import { gameOf, LOBBY_GAMES } from "@/lib/lobbyGames";

/** Each game's card takes its colours from that game's own art. */
const COLOURS: Record<string, [string, string]> = {
  quick_quiz: ["#429ef5", "#1b6fc3"], steady_hand: ["#51c102", "#2e8c00"], lightning: ["#fba41b", "#e66c00"], sprint: ["#1fb5a1", "#0e7d87"], marathon: ["#7454f7", "#4b2fd0"],
  true_false: ["#26ac9a", "#0b7d6f"], fifty_fifty: ["#4f96f7", "#6941d1"], sudden_death: ["#343854", "#14172c"], survivor: ["#f55076", "#c3195b"], risk_it: ["#de4947", "#8e1b1b"],
  streak_surge: ["#f78802", "#d3420c"], first_blood: ["#d84045", "#9c1c1c"], photo_finish: ["#0099ae", "#006c8f"], underdog: ["#8362f7", "#4c30d1"], jackpot: ["#eaa601", "#b55409"],
  blind_round: ["#2a3455", "#101427"], double_down: ["#e55588", "#af1558"], hot_seat: ["#f4663a", "#c1370d"], vs_computer: ["#7152f3", "#3c23b9"], team_battle: ["#c24f61", "#1e6dc0"],
  class_vs_class: ["#1292b9", "#6940d0"], school_vs_school: ["#3c9540", "#1b5f20"],
};
const QUESTIONS: Record<string, number> = { lightning: 15, sprint: 12, marathon: 20 };
const SECONDS: Record<string, number> = { lightning: 6, sprint: 8, marathon: 20 };
export const isGame = (id: string) => LOBBY_GAMES.some((x) => x.id === id);

export function GameCard({ id, art, host, face, module, players, code }: { id: string; art: string; host: string; face: string; module: string; players: string; code: string }) {
  const g = gameOf(id), [a, b] = COLOURS[id] ?? COLOURS.quick_quiz;
  const chips = [module || "Any module", `${QUESTIONS[id] ?? 10} questions`, `${SECONDS[id] ?? 15}s each`, ...(players ? [`Up to ${players} players`] : [])];
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "46px 56px", background: `linear-gradient(135deg, ${a}, ${b})`, color: "#fff", fontFamily: "Card" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          {face ? <img src={face} width={104} height={104} style={{ width: 104, height: 104, borderRadius: 52, border: "5px solid #fff", background: "#FFF6CC", objectFit: "cover" }} /> :
            <div style={{ width: 104, height: 104, borderRadius: 52, border: "5px solid #fff", background: "rgba(255,255,255,.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52, fontWeight: 800 }}>{(host.trim()[0] ?? "X").toUpperCase()}</div>}
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 22 }}>
            <div style={{ display: "flex", fontSize: 26, fontWeight: 800, letterSpacing: 4, opacity: 0.85 }}>HOSTED BY</div>
            <div style={{ display: "flex", fontSize: 46, fontWeight: 800 }}>{host || "A friend"}</div>
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 26, fontWeight: 800, letterSpacing: 4, padding: "12px 24px", borderRadius: 999, background: "rgba(0,0,0,.28)" }}>{g.group.toUpperCase()} GAME</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 640 }}>
          <div style={{ display: "flex", fontSize: g.name.length > 10 ? 72 : 96, fontWeight: 800, lineHeight: 1.02, textShadow: "0 6px 0 rgba(0,0,0,.25)" }}>{g.name}</div>
          <div style={{ display: "flex", fontSize: 30, lineHeight: 1.3, marginTop: 18, opacity: 0.95 }}>{g.rule}</div>
        </div>
        {art ? <img src={art} width={420} height={262} style={{ width: 420, height: 262, borderRadius: 30, border: "7px solid #fff", transform: "rotate(3deg)" }} /> : null}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", flexWrap: "wrap", width: 760 }}>
            {chips.map((c) => <div key={c} style={{ display: "flex", fontSize: 25, fontWeight: 800, padding: "9px 19px", marginRight: 12, marginTop: 12, borderRadius: 999, background: "rgba(255,255,255,.22)" }}>{c}</div>)}
          </div>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 800, marginTop: 20, color: "#FFC800" }}>Xenia Sprint</div>
        </div>
        {code ? <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "14px 34px", borderRadius: 26, background: "#fff", color: "#111", boxShadow: "0 8px 0 rgba(0,0,0,.28)" }}>
          <div style={{ display: "flex", fontSize: 22, fontWeight: 800, letterSpacing: 4 }}>JOIN CODE</div>
          <div style={{ display: "flex", fontSize: code.length > 7 ? 40 : 58, fontWeight: 800, letterSpacing: code.length > 7 ? 3 : 8 }}>{code}</div></div> : null}
      </div>
    </div>
  );
}
