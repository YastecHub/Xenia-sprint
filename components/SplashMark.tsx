/** Opening mark: Zen running with Tembo, Tobi, Ada and the fox, and the name underneath. Black and gold on white. */
export function SplashMark() {
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 14, textAlign: "center" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/splash/crew.webp" alt="Zen running with friends" draggable={false} style={{ width: "min(92vw, 440px)", height: "auto" }} />
      <div style={{ fontFamily: "var(--font-nunito), system-ui, sans-serif", fontWeight: 900, fontSize: 44, lineHeight: 1, color: "#111", letterSpacing: "-1px" }}>
        Xenia <span style={{ color: "#E5AE00" }}>Sprint</span>
      </div>
    </div>
  );
}
