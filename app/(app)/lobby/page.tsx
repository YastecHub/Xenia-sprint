import Link from "next/link";
import { requireUser } from "@/lib/session";
import { LobbyHome } from "@/components/LobbyHome";

export const metadata = { title: "Play with friends" };
export default async function Lobby() {
  const { isAdmin } = await requireUser();
  return (<div className="space-y-3">
    {isAdmin && <Link href="/germ-patrol" className="card flex items-center justify-between gap-3 !border-gold">
      <span><span className="block font-black">Germ Patrol</span><span className="block text-xs font-bold text-muted">Arcade game. Only admins can see this.</span></span><span className="btn btn-gold !min-h-10 !px-4">Play</span></Link>}
    <LobbyHome />
  </div>);
}
