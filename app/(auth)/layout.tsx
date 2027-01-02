import Link from "next/link";
import { Icon } from "@/components/Icons";
import { AuthArt } from "@/components/AuthArt";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col bg-paper">
      <header className="flex items-center justify-between px-4 h-16">
        <Link href="/" aria-label="Back to start" className="text-[#afafaf] p-2"><Icon name="close" size={26} /></Link>
        <span className="w-10" /><span className="w-10" />
      </header>
      <main id="main" className="flex-1 grid place-items-start sm:place-items-center px-5 pb-10">
        <div className="w-full max-w-[380px] space-y-5">
          <AuthArt />
          {children}
          <p className="text-xs text-muted text-center font-semibold">By continuing you agree to the <Link className="underline" href="/terms">terms</Link> and <Link className="underline" href="/privacy">privacy notice</Link>.</p>
        </div>
      </main>
    </div>
  );
}
