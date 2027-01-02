"use client";
import { usePathname } from "next/navigation";

/** One character on a soft gold circle, above a sign-in form. */
export function Art({ name, size = 190 }: { name: string; size?: number }) {
  return (<div className="relative mx-auto grid justify-items-center" style={{ height: size }}>
    <span aria-hidden className="absolute bottom-0 rounded-full bg-gold-soft" style={{ width: size - 10, height: size - 10 }} />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/mascot/cast/${name}.webp`} alt="" className="relative w-auto" style={{ height: size }} />
  </div>);
}

/** The password pages get their own character; sign in and sign up choose theirs in AuthGate. */
export function AuthArt() {
  const p = usePathname();
  return p.startsWith("/forgot") || p.startsWith("/reset") ? <Art name="penguin-point" size={160} /> : null;
}
