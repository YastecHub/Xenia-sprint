"use client";
// Shared by the intro and the /meet page: a character (or Zen) acting out a mood, with confetti and sleepy Z's.
import { Bee, type BeePose } from "@/components/Bee";
import { POINTERS, type Mood } from "@/lib/crew";

const CONF = ["#FFC800", "#1CB0F6", "#FF4B4B", "#58CC02", "#CE82FF"];
export function Confetti() {
  return <>{Array.from({ length: 14 }).map((_, i) => (
    <span key={i} aria-hidden className="cs-cf" style={{ left: `${18 + ((i * 53) % 64)}%`, background: CONF[i % CONF.length], animationDelay: `${(i % 7) * 0.18}s`, ["--dx" as string]: `${((i % 5) - 2) * 20}px` } as React.CSSProperties} />
  ))}</>;
}
export const CREW_CSS = `
.cs-stage{position:relative;display:flex;align-items:flex-end;justify-content:center}
.cs-fig{position:relative;display:inline-block;transform-origin:50% 100%}
.cs-fig img{display:block;width:auto;max-width:none;-webkit-user-drag:none}
.cs-z{position:absolute;right:8%;top:4%;font-weight:900;color:var(--color-info,#1CB0F6);animation:cs-zz 2.2s ease-in-out infinite}
.cs-cf{position:absolute;top:34%;width:8px;height:12px;border-radius:2px;animation:cs-conf 1.5s ease-out infinite;pointer-events:none}
@keyframes cs-zz{0%{opacity:0;transform:translate(0,10px) scale(.7)}40%{opacity:1}100%{opacity:0;transform:translate(14px,-30px) scale(1.3)}}
@keyframes cs-conf{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--dx),-130px) rotate(300deg);opacity:0}}
@keyframes mo-hop{0%,100%{transform:translateY(0) scale(1,1)}20%{transform:scale(1.06,.93)}50%{transform:translateY(-16%) scale(.97,1.04)}75%{transform:scale(1.04,.96)}}
@keyframes mo-jacks{0%,100%{transform:translateY(0) scaleX(1)}25%{transform:translateY(-14%) scaleX(1.1)}50%{transform:translateY(0) scaleX(.94)}75%{transform:translateY(-14%) scaleX(1.1)}}
@keyframes mo-proud{0%,100%{transform:scale(1) rotate(0)}30%,70%{transform:scale(1.1) rotate(-3deg) translateY(-3%)}50%{transform:scale(1.12) rotate(3deg) translateY(-3%)}}
@keyframes mo-shy{0%,100%{transform:rotate(0) translateY(0) scale(1)}30%,70%{transform:rotate(-7deg) translateY(4%) scale(.94)}}
@keyframes mo-sleep{0%,100%{transform:rotate(-4deg) translateY(3%) scale(.97)}50%{transform:rotate(4deg) translateY(5%) scale(.96)}}
@keyframes mo-curious{0%,100%{transform:rotate(0)}25%{transform:rotate(-9deg) translateX(-3%)}60%{transform:rotate(8deg) translateX(3%)}}
@keyframes mo-dance{0%,100%{transform:translateX(0) rotate(0)}20%{transform:translateX(-9%) rotate(-8deg) translateY(-6%)}40%{transform:translateX(0) rotate(0)}60%{transform:translateX(9%) rotate(8deg) translateY(-6%)}80%{transform:translateX(0) rotate(0)}}
@keyframes mo-victory{0%,100%{transform:translateY(0) scale(1)}25%{transform:translateY(-22%) scale(1.06) rotate(-4deg)}50%{transform:translateY(0) scale(.96,1.04)}75%{transform:translateY(-22%) scale(1.06) rotate(4deg)}}
@keyframes mo-point{0%,100%{transform:scale(1)}30%{transform:scale(1.06) rotate(-2deg)}60%{transform:scale(1.05) rotate(2deg)}}
@keyframes mo-spin{0%{transform:rotateY(0)}100%{transform:rotateY(360deg)}}
.mo-hop{animation:mo-hop 1.3s ease-in-out infinite}.mo-jacks{animation:mo-jacks .9s ease-in-out infinite}.mo-proud{animation:mo-proud 1.8s ease-in-out infinite}.mo-shy{animation:mo-shy 2.2s ease-in-out infinite}
.mo-sleep{animation:mo-sleep 3.2s ease-in-out infinite}.mo-curious{animation:mo-curious 2.2s ease-in-out infinite}.mo-dance{animation:mo-dance 1s ease-in-out infinite}.mo-victory{animation:mo-victory 1s ease-in-out infinite}
.mo-point{animation:mo-point 1.6s ease-in-out infinite}.mo-spin{animation:mo-spin 1.6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.cs-stage [class^=mo-],.cs-z,.cs-cf{animation:none!important}}
html[data-noanim="1"] .cs-stage [class^=mo-],html[data-noanim="1"] .cs-cf,html[data-noanim="1"] .cs-z{animation:none!important}
`;

/** One crew member acting out a mood. `id` is "zen" or a cast id. */
export function CrewFigure({ id, mood, size, zenPose }: { id: string; mood: Mood; size: number; zenPose?: BeePose }) {
  const pointer = mood.key === "point" && POINTERS.includes(id);
  return (
    <div className="cs-stage" style={{ height: size }}>
      <style>{CREW_CSS}</style>
      <span className={`cs-fig ${mood.anim}`} key={id + mood.key}>
        {id === "zen"
          ? <Bee pose={zenPose ?? "wave"} size={size} still={mood.key === "sleepy"} />
          // eslint-disable-next-line @next/next/no-img-element
          : <img src={`/mascot/cast/${id}${pointer ? "-point" : ""}.webp`} alt={id} draggable={false} style={{ height: size }} />}
      </span>
      {mood.key === "sleepy" && <><span className="cs-z" style={{ fontSize: size / 9 }}>Z</span><span className="cs-z" style={{ fontSize: size / 14, right: "18%", animationDelay: ".8s" }}>z</span></>}
      {(mood.key === "victory" || mood.key === "cheer") && <Confetti />}
    </div>
  );
}
