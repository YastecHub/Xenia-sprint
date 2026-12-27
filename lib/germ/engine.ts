import * as THREE from "three";

/** Germ Patrol: a jetpack bee clears germs from inside the body. Everything on screen is built from simple 3D shapes. */
export type Hud = { hp: number; ammo: number; fuel: number; score: number; stage: number; left: number; boss: number | null; power: number };
export type Phase = "title" | "playing" | "paused" | "cleared" | "over" | "won";
export type Input = { x: number; y: number; fire: boolean };
export const MAX_AMMO = 30;

export const STAGES = [
  { name: "The Lungs", boss: "Giant TB bacillus", sky: 0x3a1220, wall: 0xc4566b, cell: 0xff8fa3, waves: 9 },
  { name: "The Bloodstream", boss: "Malaria overlord", sky: 0x2b0508, wall: 0x8f1620, cell: 0xd92b35, waves: 12 },
  { name: "The Gut", boss: "Hookworm king", sky: 0x231607, wall: 0x8a5a24, cell: 0xd99a4e, waves: 15 },
];

type Kind = "coccus" | "rod" | "virus" | "boss";
type Foe = { m: THREE.Group; kind: Kind; hp: number; max: number; r: number; v: THREE.Vector2; t: number; flash: number };
type Shot = { m: THREE.Object3D; v: THREE.Vector2; life: number; foe: boolean; dmg: number };
type Spark = { m: THREE.Mesh; v: THREE.Vector3; life: number };

const W = 44, H = 22;   // arena size; the floor is at y = 0
const LEDGES = [{ x: -13, y: 6, w: 8 }, { x: 3, y: 10.5, w: 9 }, { x: 15, y: 5.5, w: 7 }];
const mat = (color: number, glow = 0) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, emissive: color, emissiveIntensity: glow });
const ball = (r: number, color: number, glow = 0) => new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), mat(color, glow));

function makeBee() {
  const g = new THREE.Group(), body = new THREE.Group();
  const yellow = 0xffc800, black = 0x15130d;
  const belly = ball(0.85, yellow, 0.12); belly.scale.set(1, 1.05, 0.95); body.add(belly);
  for (const y of [-0.28, -0.6]) { const s = new THREE.Mesh(new THREE.TorusGeometry(Math.sqrt(0.72 - y * y) * 0.98, 0.09, 8, 28), mat(black)); s.rotation.x = Math.PI / 2; s.position.y = y; body.add(s); }
  const head = ball(0.66, yellow, 0.12); head.position.set(0.18, 1.12, 0); body.add(head);
  for (const z of [0.25, -0.2]) { const eye = ball(0.2, 0xffffff, 0.3); eye.position.set(0.68, 1.22, z + 0.1); body.add(eye); const pupil = ball(0.11, black); pupil.position.set(0.85, 1.22, z + 0.12); body.add(pupil); }
  for (const z of [0.25, -0.25]) { const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55), mat(black)); stalk.position.set(0.2, 1.9, z); stalk.rotation.x = z; body.add(stalk); const tip = ball(0.1, black); tip.position.set(0.2, 2.18, z * 1.35); body.add(tip); }
  const pack = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.7, 6, 14), mat(0x4a5568)); pack.position.set(-0.9, 0.15, 0.25); body.add(pack);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.28, 14), mat(0x1f2937)); nozzle.position.set(-0.9, -0.6, 0.25); body.add(nozzle);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.1, 14), new THREE.MeshBasicMaterial({ color: 0x4fd1ff, transparent: true, opacity: 0.85 })); flame.position.set(-0.9, -1.3, 0.25); flame.rotation.x = Math.PI; body.add(flame);
  const wings = [1, -1].map((side) => { const w = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), new THREE.MeshBasicMaterial({ color: 0xbfe7ff, transparent: true, opacity: 0.6, side: THREE.DoubleSide })); w.scale.set(0.62, 1, 1); w.position.set(-0.45, 0.95, side * 0.55); body.add(w); return w; });
  const blaster = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.95, 14), mat(0x22c55e, 0.25)); blaster.rotation.z = -Math.PI / 2; blaster.position.set(0.85, 0.2, 0.55); body.add(blaster);
  g.add(body);
  return { g, body, flame, wings };
}

function makeFoe(kind: Kind, stage: number): { m: THREE.Group; hp: number; r: number } {
  const g = new THREE.Group();
  const eyes = (z: number, x: number, y: number, s: number) => { for (const d of [-1, 1]) { const e = ball(s, 0xffffff, 0.35); e.position.set(x + d * s * 1.35, y, z); g.add(e); const p = ball(s * 0.55, 0x111111); p.position.set(x + d * s * 1.35, y, z + s * 0.75); g.add(p); } };
  const spikes = (r: number, n: number, color: number) => { for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 2, rad = Math.sqrt(1 - y * y), a = i * 2.4; const dir = new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad); const s = new THREE.Mesh(new THREE.ConeGeometry(r * 0.14, r * 0.55, 8), mat(color)); s.position.copy(dir).multiplyScalar(r * 1.15); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); g.add(s); } };
  if (kind === "coccus") { for (const [x, y] of [[0, 0], [0.55, 0.35], [-0.5, 0.3], [0.1, -0.55]]) { const b = ball(0.5, 0x8b5cf6, 0.2); b.position.set(x, y, 0); g.add(b); } eyes(0.55, 0, 0.05, 0.16); return { m: g, hp: 2, r: 0.9 }; }
  if (kind === "rod") { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 1.2, 8, 18), mat(0x22b573, 0.2)); b.rotation.z = Math.PI / 2; g.add(b); eyes(0.55, 0.25, 0.1, 0.15); return { m: g, hp: 4, r: 1.0 }; }
  if (kind === "virus") { g.add(ball(0.6, 0xf97316, 0.25)); spikes(0.6, 18, 0xffb26b); eyes(0.62, 0, 0.05, 0.15); return { m: g, hp: 3, r: 0.95 }; }
  if (stage === 0) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(1.7, 3.6, 12, 28), mat(0xd6336c, 0.18)); b.rotation.z = Math.PI / 2.4; g.add(b); eyes(1.75, 0.2, 0.5, 0.45); return { m: g, hp: 60, r: 2.6 }; }
  if (stage === 1) { g.add(ball(2.3, 0x7c3aed, 0.2)); spikes(2.3, 30, 0xc4a1ff); eyes(2.35, 0, 0.3, 0.45); return { m: g, hp: 85, r: 2.9 }; }
  for (let i = 0; i < 9; i++) { const s = ball(1.5 - i * 0.11, i % 2 ? 0xe8b06a : 0xd68b45, 0.15); s.position.set(i * 1.15 - 1.5, Math.sin(i * 0.9) * 0.9, -i * 0.05); g.add(s); }
  eyes(1.5, -1.5, 0.45, 0.4); return { m: g, hp: 110, r: 2.8 };
}

/** The antibody the bee fires: a Y shape. */
function makeAntibody(big: boolean) {
  const g = new THREE.Group(), c = big ? 0xffe45c : 0x7dd3fc, mm = new THREE.MeshBasicMaterial({ color: c });
  const bar = (len: number, x: number, y: number, rz: number) => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, len, 3, 8), mm); b.position.set(x, y, 0); b.rotation.z = rz; g.add(b); };
  bar(0.35, -0.2, 0, Math.PI / 2); bar(0.35, 0.18, 0.18, -Math.PI / 4); bar(0.35, 0.18, -0.18, -(3 * Math.PI) / 4);
  if (big) g.scale.setScalar(1.6);
  return g;
}

export function createGame(canvas: HTMLCanvasElement, onHud: (h: Hud) => void, onPhase: (p: Phase) => void, sound: (s: "shot" | "hit" | "hurt" | "clear" | "lose") => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x40202a, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(6, 14, 12); scene.add(sun);
  const world = new THREE.Group(); scene.add(world);
  const bee = makeBee(); scene.add(bee.g);
  let cells: THREE.Mesh[] = [];
  let foes: Foe[] = [], shots: Shot[] = [], sparks: Spark[] = [];
  const pos = new THREE.Vector2(0, 1.2), vel = new THREE.Vector2();
  const input: Input = { x: 0, y: 0, fire: false };
  let phase: Phase = "title", stage = 0, hp = 100, ammo = MAX_AMMO, fuel = 100, score = 0, toSpawn = 0, spawnIn = 0, cool = 0, hurt = 0, power = 0, face = 1, clock = 0, hudIn = 0, bossSent = false;
  const sparkGeo = new THREE.SphereGeometry(0.14, 8, 6), toxinGeo = new THREE.SphereGeometry(0.28, 12, 10);

  const set = (p: Phase) => { phase = p; onPhase(p); };
  const drop = (o: THREE.Object3D) => { o.parent?.remove(o); o.traverse((c) => { const m = c as THREE.Mesh; if (!m.isMesh) return; if (m.geometry !== sparkGeo && m.geometry !== toxinGeo) m.geometry.dispose(); (m.material as THREE.Material).dispose(); }); };

  function build() {
    const s = STAGES[stage];
    scene.background = new THREE.Color(s.sky); scene.fog = new THREE.Fog(s.sky, 30, 75);
    [...world.children].forEach(drop); cells = [];
    const floor = new THREE.Mesh(new THREE.BoxGeometry(W + 30, 3, 6), mat(s.wall, 0.1)); floor.position.set(0, -1.5, -0.5); world.add(floor);
    const roof = floor.clone(); roof.geometry = floor.geometry.clone(); roof.material = (floor.material as THREE.MeshStandardMaterial).clone(); roof.position.y = H + 2.2; world.add(roof);
    for (let x = -W / 2 - 8; x <= W / 2 + 8; x += 2.6) for (const [y, up] of [[0, 1], [H + 0.8, -1]]) { const bump = ball(1.15, s.wall, 0.12); bump.position.set(x + (up > 0 ? 0 : 1.3), y - up * 0.55, -2.5); world.add(bump); }
    for (const l of LEDGES) { const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, l.w - 1.1, 6, 16), mat(s.wall, 0.28)); p.rotation.z = Math.PI / 2; p.position.set(l.x, l.y - 0.55, 0); world.add(p); }
    for (let i = 0; i < 55; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.42, 10, 20), mat(s.cell, 0.08)); c.position.set((Math.random() - 0.5) * (W + 36), Math.random() * H, -7 - Math.random() * 22); c.rotation.set(Math.random() * 3, Math.random() * 3, 0); c.userData.v = 0.6 + Math.random() * 1.4; world.add(c); cells.push(c); }
    for (const x of [-W / 2, W / 2]) { const wall = new THREE.Mesh(new THREE.BoxGeometry(1.2, H + 6, 4), mat(s.wall, 0.15)); wall.position.set(x + Math.sign(x) * 1.2, H / 2, -1); world.add(wall); }
  }

  function begin(n: number, fresh: boolean) {
    stage = n; build();
    foes.forEach((f) => drop(f.m)); shots.forEach((s) => drop(s.m)); sparks.forEach((s) => drop(s.m)); foes = []; shots = []; sparks = [];
    pos.set(0, 1.2); vel.set(0, 0); hp = 100; ammo = MAX_AMMO; fuel = 100; power = 0; if (fresh) score = 0;
    toSpawn = STAGES[n].waves; spawnIn = 1; bossSent = false; input.x = input.y = 0; input.fire = false; set("playing");
  }

  function spawn(kind: Kind) {
    const { m, hp: h, r } = makeFoe(kind, stage);
    const side = Math.random() < 0.5 ? -1 : 1;
    m.position.set(kind === "boss" ? (pos.x > 0 ? -W / 2 + 6 : W / 2 - 6) : side * (W / 2 - 1.5), 3 + Math.random() * (H - 7), 0);
    scene.add(m); foes.push({ m, kind, hp: h, max: h, r, v: new THREE.Vector2(), t: Math.random() * 6, flash: 0 });
  }

  function burst(x: number, y: number, color: number, n: number) {
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(sparkGeo, new THREE.MeshBasicMaterial({ color, transparent: true })); m.position.set(x, y, 0.5); scene.add(m); sparks.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 6), life: 0.7 }); }
  }

  function shoot() {
    if (ammo <= 0 || cool > 0) return;
    ammo--; cool = power > 0 ? 0.13 : 0.2;
    let best: Foe | null = null, bd = 18;
    for (const f of foes) { const d = Math.hypot(f.m.position.x - pos.x, f.m.position.y - pos.y); if (d < bd) { bd = d; best = f; } }
    const dir = best ? new THREE.Vector2(best.m.position.x - pos.x, best.m.position.y - pos.y - 0.2).normalize() : new THREE.Vector2(face, 0);
    if (best) face = dir.x >= 0 ? 1 : -1;
    const m = makeAntibody(power > 0); m.position.set(pos.x + dir.x * 1.3, pos.y + 0.2 + dir.y * 1.3, 0.3); m.rotation.z = Math.atan2(dir.y, dir.x); scene.add(m);
    shots.push({ m, v: dir.multiplyScalar(24), life: 1.1, foe: false, dmg: power > 0 ? 2 : 1 }); sound("shot");
  }

  function damage(n: number) {
    if (hurt > 0 || phase !== "playing") return;
    hp = Math.max(0, hp - n); hurt = 0.9; sound("hurt"); burst(pos.x, pos.y, 0xffffff, 8);
    if (hp === 0) { set("over"); sound("lose"); }
  }

  function step(dt: number) {
    clock += dt;
    for (const c of cells) { c.position.x += (c.userData.v as number) * dt; c.rotation.x += dt * 0.4; if (c.position.x > W / 2 + 18) c.position.x = -W / 2 - 18; }
    const flying = phase === "playing" && input.y > 0.25 && fuel > 0;
    bee.wings.forEach((w, i) => { w.rotation.x = Math.sin(clock * 38) * 0.6 * (i ? -1 : 1); });
    bee.flame.visible = flying || phase === "title"; bee.flame.scale.set(1, 0.75 + Math.random() * 0.55, 1);
    if (phase === "title") {   // the cover: the bee hovers while germs drift behind
      bee.g.position.set(0, 9.2 + Math.sin(clock * 1.6) * 0.5, 4); bee.g.scale.setScalar(1.9); bee.body.rotation.y = -0.45 + Math.sin(clock * 0.7) * 0.35;
      for (const f of foes) { f.m.position.x += Math.sin(clock + f.t) * dt * 0.6; f.m.position.y += Math.cos(clock * 1.3 + f.t) * dt * 0.6; f.m.rotation.y += dt * 0.5; }
      camera.position.set(0, 9.5, camera.aspect < 1 ? 27 : 20); camera.lookAt(0, 9.5, 0); return;
    }
    bee.g.scale.setScalar(1);
    if (phase !== "playing") return;
    // movement: gravity pulls down, the jetpack burns fuel and refills while resting
    vel.x += (input.x * 11 - vel.x) * Math.min(1, dt * 8);
    if (flying) { vel.y += 36 * input.y * dt; fuel = Math.max(0, fuel - 24 * dt); }
    vel.y = Math.max(-13, Math.min(10, vel.y - 17 * dt));
    const wasY = pos.y; pos.x = Math.max(-W / 2 + 1, Math.min(W / 2 - 1, pos.x + vel.x * dt)); pos.y += vel.y * dt;
    let grounded = false;
    if (pos.y <= 1.1) { pos.y = 1.1; vel.y = 0; grounded = true; }
    for (const l of LEDGES) if (vel.y <= 0 && wasY >= l.y + 1.05 && pos.y <= l.y + 1.1 && Math.abs(pos.x - l.x) < l.w / 2) { pos.y = l.y + 1.1; vel.y = 0; grounded = true; }
    if (pos.y > H - 1.5) { pos.y = H - 1.5; vel.y = 0; }
    if (grounded) fuel = Math.min(100, fuel + 40 * dt); else if (!flying) fuel = Math.min(100, fuel + 7 * dt);
    if (Math.abs(input.x) > 0.15) face = input.x > 0 ? 1 : -1;
    cool -= dt; hurt -= dt; power = Math.max(0, power - dt); if (input.fire) shoot();
    bee.g.position.set(pos.x, pos.y, 0); bee.body.rotation.y = face > 0 ? -0.25 : Math.PI + 0.25; bee.body.rotation.z = -vel.x * 0.018 * face; bee.g.visible = hurt <= 0 || Math.floor(clock * 16) % 2 === 0;

    // germs
    spawnIn -= dt;
    if (toSpawn > 0 && spawnIn <= 0 && foes.length < 4 + stage) { const r = Math.random(); spawn(r < 0.45 ? "coccus" : r < 0.72 + 0.05 * stage ? "virus" : "rod"); toSpawn--; spawnIn = 2.1 - stage * 0.25; }
    if (toSpawn === 0 && !bossSent && foes.length === 0) { bossSent = true; spawn("boss"); }
    for (const f of foes) {
      f.t += dt; f.flash -= dt;
      const dx = pos.x - f.m.position.x, dy = pos.y - f.m.position.y, d = Math.hypot(dx, dy) || 1;
      const sp = f.kind === "virus" ? 4.6 : f.kind === "coccus" ? 3 : f.kind === "rod" ? 1.8 : 2.1 + stage * 0.4;
      const keep = f.kind === "rod" && d < 11 ? -0.5 : 1;
      f.v.x += ((dx / d) * sp * keep + Math.sin(f.t * 2.1) * 1.4 - f.v.x) * dt * 2; f.v.y += ((dy / d) * sp * keep + Math.cos(f.t * 1.7) * 1.6 - f.v.y) * dt * 2;
      f.m.position.x = Math.max(-W / 2 + 1, Math.min(W / 2 - 1, f.m.position.x + f.v.x * dt)); f.m.position.y = Math.max(1, Math.min(H - 1.5, f.m.position.y + f.v.y * dt));
      f.m.rotation.y = f.kind === "virus" ? Math.sin(f.t * 2) * 0.5 : 0; f.m.rotation.z = Math.sin(f.t * 3) * 0.12;
      f.m.scale.setScalar(f.flash > 0 ? 1.18 : 1 + Math.sin(f.t * 5) * 0.03);
      if (d < f.r + 0.7) damage(f.kind === "boss" ? 24 : 12);
      const firing = f.kind === "rod" ? 2.4 : f.kind === "boss" ? 1.5 - stage * 0.2 : 0;
      if (firing && f.t % firing < dt && d < 22) {
        const spread = f.kind === "boss" ? [-0.28, 0, 0.28] : [0];
        for (const a of spread) { const m = new THREE.Mesh(toxinGeo, new THREE.MeshBasicMaterial({ color: 0xa3e635 })); m.position.set(f.m.position.x, f.m.position.y, 0.3); scene.add(m); const an = Math.atan2(dy, dx) + a; shots.push({ m, v: new THREE.Vector2(Math.cos(an), Math.sin(an)).multiplyScalar(8 + stage), life: 3, foe: true, dmg: 10 }); }
      }
    }
    for (const s of shots) {
      s.life -= dt; s.m.position.x += s.v.x * dt; s.m.position.y += s.v.y * dt;
      if (s.foe) { if (Math.hypot(s.m.position.x - pos.x, s.m.position.y - pos.y) < 1) { s.life = 0; damage(s.dmg); } continue; }
      for (const f of foes) {
        if (f.hp <= 0 || Math.hypot(s.m.position.x - f.m.position.x, s.m.position.y - f.m.position.y) > f.r) continue;
        f.hp -= s.dmg; f.flash = 0.08; s.life = 0; sound("hit"); burst(s.m.position.x, s.m.position.y, 0x7dd3fc, 3);
        if (f.hp <= 0) { score += f.kind === "boss" ? 500 : f.max * 10; burst(f.m.position.x, f.m.position.y, 0xffc800, f.kind === "boss" ? 60 : 14); if (f.kind !== "boss" && Math.random() < 0.2) hp = Math.min(100, hp + 8); }
        break;
      }
    }
    shots = shots.filter((s) => { if (s.life > 0) return true; drop(s.m); return false; });
    const bossDown = foes.some((f) => f.kind === "boss" && f.hp <= 0);
    foes = foes.filter((f) => { if (f.hp > 0) return true; drop(f.m); return false; });
    for (const s of sparks) { s.life -= dt; s.m.position.addScaledVector(s.v, dt); (s.m.material as THREE.MeshBasicMaterial).opacity = Math.max(0, s.life / 0.7); }
    sparks = sparks.filter((s) => { if (s.life > 0) return true; drop(s.m); return false; });
    if (bossDown) { score += hp * 2; sound("clear"); set(stage === STAGES.length - 1 ? "won" : "cleared"); }

    // camera follows, looking further back on a tall phone screen
    const dist = camera.aspect < 1 ? 30 : 22;
    camera.position.x += (pos.x + face * 2 - camera.position.x) * Math.min(1, dt * 4);
    camera.position.y += (Math.max(camera.aspect < 1 ? 7 : 6, Math.min(H - 6, pos.y + 1.5)) - camera.position.y) * Math.min(1, dt * 4);
    camera.position.z = dist; camera.lookAt(camera.position.x, camera.position.y - 0.5, 0);
  }

  const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const watch = new ResizeObserver(resize); watch.observe(canvas); resize();

  // cover scene
  build();
  for (const [k, x, y, z] of [["virus", -5, 13.5, -3], ["coccus", 5.2, 6, -2], ["rod", 4.6, 14.5, -5], ["coccus", -5.5, 4.5, -6]] as [Kind, number, number, number][]) {
    const { m, hp: h, r } = makeFoe(k, 0); m.position.set(x, y, z); scene.add(m); foes.push({ m, kind: k, hp: h, max: h, r, v: new THREE.Vector2(), t: Math.random() * 6, flash: 0 });
  }
  let last = performance.now(), raf = 0;
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; step(dt); renderer.render(scene, camera);
    hudIn -= dt;
    if (hudIn <= 0) { hudIn = 0.1; const b = foes.find((f) => f.kind === "boss"); onHud({ hp, ammo, fuel, score, stage, left: toSpawn + foes.length, boss: b && phase !== "title" ? b.hp / b.max : null, power: Math.ceil(power) }); }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return {
    input,
    start: () => begin(0, true),
    next: () => begin(stage + 1, false),
    retry: () => begin(stage, true),
    pause: () => { if (phase === "playing") { input.fire = false; set("paused"); } },
    resume: () => { if (phase === "paused") { hurt = 1.2; set("playing"); } },
    reload: (right: boolean) => { ammo = right ? MAX_AMMO : Math.min(MAX_AMMO, ammo + 10); if (right) power = 10; },
    dispose: () => { cancelAnimationFrame(raf); watch.disconnect(); [...scene.children].forEach(drop); sparkGeo.dispose(); toxinGeo.dispose(); renderer.dispose(); },
  };
}
export type Game = ReturnType<typeof createGame>;
