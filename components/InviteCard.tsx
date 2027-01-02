import { preload } from "react-dom";
import { avatarUrl, splitAv } from "@/components/Avatar";
import { invitePrices } from "@/lib/pay/plans";

/** The invite card drawn on the screen itself, so it shows at once. Link previews use the same design from /og/invite. */
export function InviteCard({ name, avatar, code }: { name: string; avatar?: string | null; code: string }) {
  preload("/og-mascot/invite-bg2.jpg", { as: "image", fetchPriority: "high" });
  const photo = avatarUrl(avatar), base = splitAv(avatar).base, pose = /^bee-[a-z]{2,12}$/.test(base) ? base.slice(4) : "";
  const t = (n: number) => `${n / 12}cqw`;
  const price = invitePrices();
  return (<div role="img" aria-label={`Your invite card: 20% off the first month, ${price.first} instead of ${price.month}`} className="w-full overflow-hidden rounded-3xl border-2 border-line" style={{ containerType: "inline-size", background: "#fff" }}>
    <div className="relative font-black" style={{ aspectRatio: "1200 / 630", background: "url(/og-mascot/invite-bg2.jpg) center / cover", lineHeight: 1.15, color: "#17171C" }}>
      <div className="absolute flex items-center" style={{ left: t(70), top: t(58), gap: t(20) }}>
        <span className="grid shrink-0 place-items-center overflow-hidden rounded-full" style={{ width: t(120), height: t(120), border: `${t(6)} solid #FFC800`, background: "#FFF3C2" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {photo ? <img src={photo} alt="" className="size-full object-cover" /> : pose ? <img src={`/og-mascot/av/${pose}.png`} alt="" className="h-[85%] w-auto" /> : <span style={{ fontSize: t(60) }}>{name.trim().slice(0, 1).toUpperCase()}</span>}
        </span>
        <div><div className="truncate" style={{ fontSize: t(44), maxWidth: t(520) }}>{name}</div><div style={{ fontSize: t(28), color: "#77777F" }}>invites you to join</div></div>
      </div>
      <div className="absolute whitespace-nowrap" style={{ left: t(70), top: t(200), fontSize: t(104), lineHeight: 1 }}>Xenia <span style={{ color: "#E5AE00" }}>Sprint</span></div>
      <div className="absolute flex items-baseline whitespace-nowrap" style={{ left: t(70), top: t(318), gap: t(22) }}>
        <s style={{ fontSize: t(44), color: "#A4A4AE" }}>{price.month}</s><span style={{ fontSize: t(116), lineHeight: 1.1 }}>{price.first}</span><span style={{ fontSize: t(32), color: "#77777F" }}>first month</span>
      </div>
      <div className="absolute flex items-center whitespace-nowrap" style={{ left: t(70), top: t(488), gap: t(16) }}>
        <span className="rounded-full" style={{ background: "#17171C", color: "#FFC800", fontSize: t(30), padding: `${t(12)} ${t(26)}` }}>20% OFF</span>
        <span className="truncate rounded-full" style={{ border: `${t(4)} solid #FFC800`, background: "#fff", fontSize: t(code.length > 14 ? 26 : 34), maxWidth: t(460), padding: `${t(8)} ${t(28)}` }}>my code: {code}</span>
      </div>
    </div>
  </div>);
}
