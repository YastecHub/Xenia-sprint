import { CoursePrompt } from "@/components/CoursePrompt";
import { WinnersGate } from "@/components/MonthWinners";
import { PayRecheck } from "@/components/PayRecheck";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { LevelInvite } from "@/components/LevelInvite";
import { StreakGuideOnce } from "@/components/StreakGuide";
import { enrolAll100 } from "@/lib/enrol100";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { requireUser } from "@/lib/session";
import { Nav } from "@/components/Nav";
import { TopBar } from "@/components/TopBar";
import { DarkImages } from "@/components/DarkImages";
import { HideOnSettings } from "@/components/HideOnSettings";
import { Snow } from "@/components/Snow";
import { Notice } from "@/components/ui";
import { Suspense } from "react";
import { NavProgress } from "@/components/NavProgress";
import { PushPrompt } from "@/components/PushPrompt";
import { UsagePing } from "@/components/UsagePing";
import { SchoolPrompt } from "@/components/SchoolPrompt";
import { PhonePrompt } from "@/components/PhonePrompt";
import { NotifyWatcher } from "@/components/NotifyWatcher";
import { AnnouncementPop } from "@/components/AnnouncementPop";
import { IntroScreens } from "@/components/IntroScreens";
import { Milestone } from "@/components/Milestone";
import { ReminderRunner } from "@/components/ReminderRunner";
import NetworkBanner from "@/components/NetworkBanner";
import { StreakNudge } from "@/components/StreakNudge";
import { AppTour } from "@/components/AppTour";
import { LeagueUpWatcher } from "@/components/LeagueUp";
import { GlobalHaptics } from "@/components/GlobalHaptics";
import { StreakCelebration } from "@/components/StreakCelebration";
import { XpToast } from "@/components/XpToast";
import { PromoPopup } from "@/components/PromoPopup";
import { NewYear } from "@/components/NewYear";
import { FiveHundred } from "@/components/FiveHundred";
import { Sprint } from "@/components/Sprint";
import { DailyChest } from "@/components/DailyChest";
import { ChestUnlocked } from "@/components/ChestUnlocked";
import { InstallPrompt } from "@/components/InstallPrompt";
import { InviteApply } from "@/components/InviteApply";
import { PlanGate } from "@/components/PlanGate";
import type { MyPlan } from "@/lib/pay/plans";
import { DeviceGuard } from "@/components/DeviceGuard";

async function openInvited() {
  "use server";
  const { sb, user } = await requireUser();
  const { error } = await sb.rpc("set_track", { p_track: "100l" });
  if (error) redirect("/level");
  await enrolAll100(sb, user.id);
  revalidatePath("/", "layout");
  redirect("/learn");
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { sb, profile, isStaff } = await requireUser();
  if (!profile.onboarded) redirect("/onboarding");
  const plan = isStaff ? null : ((await sb.rpc("my_plan")).data as MyPlan | null);
  const locked = plan?.state === "locked";   // the database decides, and it also refuses the content
  // Accounts given early access to 100 level are invited in until they switch to it.
  const invited = (profile as { track?: string }).track !== "100l" && !!(await sb.from("track_access").select("track").eq("user_id", profile.id).eq("track", "100l").maybeSingle()).data;
  return (
    <div className="side-room">
      <Suspense fallback={null}><NavProgress /></Suspense><PayRecheck due={locked && !!plan?.card && plan.auto_renew} /><WinnersGate /><CoursePrompt userId={profile.id} />
      <Suspense fallback={null}><UsagePing /></Suspense>
      <NotifyWatcher /><SchoolPrompt /><PhonePrompt /><AnnouncementPop /><IntroScreens /><Milestone />
      <NetworkBanner />
      <LeagueUpWatcher /><AppTour tests={["100l", "jupeb", "jamb"].includes((profile as { track?: string }).track ?? "")} userId={profile.id} fresh={Date.now() - new Date((profile as { created_at?: string }).created_at ?? 0).getTime() < 3 * 86400000} />
      <GlobalHaptics /><DeviceGuard userId={profile.id} />
      <NewYear /><Sprint /><FiveHundred /><PromoPopup /><StreakCelebration /><XpToast /><DailyChest /><ChestUnlocked /><InviteApply />
      <PushPrompt userId={profile.id} /><InstallPrompt />
      <StreakGuideOnce />
      {invited && <LevelInvite userId={profile.id} open={openInvited} />}
      <ReminderRunner userId={profile.id} />
      <Nav isStaff={isStaff} locked={locked} atlas={(profile as { track?: string }).track === "mbbs"} />
      {/* JUPEB has no atlas. */}
      {(profile as { track?: string }).track !== "mbbs" && <style>{`a[href="/atlas"]{display:none!important}`}</style>}
      {/* Wide screens: the profile picture sits at the bottom left, away from the menu button. */}
      <Link href="/profile" aria-label="Your profile" className="side-me hidden md:block"><Avatar avatar={profile.avatar} name={profile.display_name} size={42} /></Link>
      <DarkImages /><HideOnSettings><TopBar /></HideOnSettings>
      <Snow />
      <main id="main" className="max-w-5xl mx-auto p-4 pb-28 md:pb-10 space-y-5">
        {profile.status === "suspended" && <Notice kind="bad">Your account is paused. Contact your course team.</Notice>}
        <StreakNudge />
        <PlanGate plan={plan} locked={locked}>{children}</PlanGate>
      </main>
    </div>
  );
}
