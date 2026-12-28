import { Bee } from "@/components/Bee";

/** Opening mark: the 3D Zen waving next to a lively crew member, with the name underneath. Black on golden yellow. */
export function SplashMark({ animate = true }: { animate?: boolean }) {
  void animate;
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 14, textAlign: "center" }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 4 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="xs-bob" src="/mascot/cast/bear.webp" alt="" draggable={false} style={{ height: 150, width: "auto", marginRight: -18 }} />
        <Bee pose="wave" size={220} label="Zen the Xenia bee" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="xs-bob" src="/mascot/cast/girl.webp" alt="" draggable={false} style={{ height: 150, width: "auto", marginLeft: -18, animationDelay: ".3s" }} />
      </div>
      <div style={{ fontFamily: "var(--font-nunito), system-ui, sans-serif", fontWeight: 900, fontSize: 44, lineHeight: 1, color: "#111", letterSpacing: "-1px" }}>
        Xenia <span style={{ color: "#fff", WebkitTextStroke: "3px #111", paintOrder: "stroke fill" }}>Sprint</span>
      </div>
    </div>
  );
}
