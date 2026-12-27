import * as THREE from "three";

/** Zeni, the Xenia Sprint bee, as a small 3D scene: bobbing, blinking, waving, flapping and looking at your finger. Returns a canvas and a stop function. */
export function createZeni(size: number, opts: { wave?: boolean } = {}): { canvas: HTMLCanvasElement; dispose: () => void } {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(size, size);
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.2, 9.2); camera.lookAt(0, 0.05, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xffd27a, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(2.5, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xfff0a8, 1.4); rim.position.set(-4, 2, -3); scene.add(rim);

  const mat = (c: number, o: { rough?: number; metal?: number; opacity?: number; emissive?: number } = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.rough ?? 0.42, metalness: o.metal ?? 0, transparent: o.opacity !== undefined, opacity: o.opacity ?? 1, emissive: o.emissive ?? 0x000000 });
  const YEL = mat(0xffc800), YEL2 = mat(0xffd640), BLK = mat(0x1d1a16, { rough: 0.5 }), WHITE = mat(0xffffff, { rough: 0.25 }), PINK = mat(0xff7aa8, { rough: 0.6 });
  const sph = (r: number, m: THREE.Material, sx = 1, sy = 1, sz = 1) => { const x = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), m); x.scale.set(sx, sy, sz); return x; };

  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);

  // Abdomen with black stripes and a stinger
  const abd = new THREE.Group(); abd.position.set(0, -0.95, -0.2); abd.rotation.x = 0.18; body.add(abd);
  abd.add(sph(0.82, YEL, 1, 1.12, 1));
  [-0.18, -0.52].forEach((dy, i) => { const r = Math.sqrt(Math.max(0.01, 1 - Math.pow(dy / 0.92, 2))) * 0.82; const t = new THREE.Mesh(new THREE.TorusGeometry(r * 0.96, 0.1 - i * 0.015, 16, 56), BLK); t.rotation.x = Math.PI / 2; t.position.y = dy; abd.add(t); });
  const sting = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.4, 16), BLK); sting.position.set(0, -1.02, -0.45); sting.rotation.x = -2.3; abd.add(sting);

  // Head
  const head = new THREE.Group(); head.position.set(0, 0.55, 0.05); body.add(head);
  head.add(sph(1, YEL, 1.02, 0.96, 0.98));
  const eyes: THREE.Mesh[] = []; const pupils: THREE.Mesh[] = [];
  [-1, 1].forEach((s) => {
    const e = sph(0.27, WHITE, 1, 1.18, 0.55); e.position.set(s * 0.36, 0.14, 0.86); head.add(e); eyes.push(e);
    const p = sph(0.15, BLK, 1, 1.15, 0.6); p.position.set(s * 0.36, 0.12, 0.99); head.add(p); pupils.push(p);
    const h = sph(0.05, WHITE, 1, 1, 0.6); h.position.set(s * 0.36 + 0.05, 0.2, 1.06); head.add(h);
    const c = sph(0.14, PINK, 1, 0.7, 0.35); c.position.set(s * 0.66, -0.14, 0.72); head.add(c);
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.2, 4, 10), BLK); brow.position.set(s * 0.38, 0.5, 0.82); brow.rotation.z = Math.PI / 2 - s * 0.14; head.add(brow);
  });
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 12, 28, Math.PI), BLK); mouth.rotation.z = Math.PI; mouth.position.set(0, -0.2, 0.93); head.add(mouth);

  // Antennae
  const ants: THREE.Group[] = [];
  [-1, 1].forEach((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.38, 0.85, 0.1); g.rotation.z = -s * 0.42;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.7, 10), BLK); st.position.y = 0.35; g.add(st);
    const tip = sph(0.11, YEL2); tip.position.y = 0.74; g.add(tip);
    head.add(g); ants.push(g);
  });

  // Wings
  const wings: THREE.Group[] = [];
  [-1, 1].forEach((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.35, 0.0, -0.6);
    const w = sph(1, mat(0xe9f6ff, { rough: 0.15, opacity: 0.85, emissive: 0x335577 }), 0.95, 0.06, 0.5); w.position.x = s * 0.95; w.rotation.z = s * 0.5; g.add(w);
    body.add(g); wings.push(g);
  });

  // Arms and feet
  const armL = new THREE.Group(), armR = new THREE.Group();
  [armL, armR].forEach((a, i) => { const s = i ? 1 : -1; a.position.set(s * 0.82, -0.58, 0.3); const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.34, 6, 14), YEL); l.position.y = -0.2; a.add(l); const hnd = sph(0.14, BLK); hnd.position.y = -0.46; a.add(hnd); body.add(a); });
  [-1, 1].forEach((s) => { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.22, 6, 12), BLK); f.position.set(s * 0.3, -1.78, 0.12); body.add(f); const t = sph(0.15, BLK, 1.2, 0.6, 1.4); t.position.set(s * 0.3, -1.98, 0.22); body.add(t); });

  const R = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let tx = 0, ty = 0, hop = 0, hv = 0, spin = 0, blink = 0, nextBlink = 1.5, raf = 0, last = performance.now(), t = 0, alive = true, visible = true;
  const onMove = (e: PointerEvent) => { const r = renderer.domElement.getBoundingClientRect(); tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 260)); ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 260)); };
  const onTap = () => { if (hop <= 0.01) { hv = 5.6; spin = 1; } };
  window.addEventListener("pointermove", onMove, { passive: true });
  renderer.domElement.addEventListener("pointerdown", onTap);
  renderer.domElement.style.touchAction = "manipulation"; renderer.domElement.style.cursor = "pointer";
  const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((en) => { visible = !!en[0]?.isIntersecting; }) : null; io?.observe(renderer.domElement);

  const frame = (now: number) => {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || document.visibilityState !== "visible") return;
    t += dt;
    const bob = Math.sin(t * 2.2) * 0.14;
    hv -= 14 * dt; hop += hv * dt; if (hop < 0) { hop = 0; hv = 0; }
    if (spin > 0) spin = Math.max(0, spin - dt * 1.4);
    root.position.y = bob + hop * 0.35;
    root.rotation.y = Math.sin(t * 0.9) * 0.18 + (1 - Math.pow(1 - spin, 3)) * 0 + spin * Math.PI * 2;
    root.rotation.z = Math.sin(t * 1.1) * 0.05;
    head.rotation.y += (tx * 0.5 - head.rotation.y) * 0.12; head.rotation.x += (ty * 0.3 - head.rotation.x) * 0.12;
    pupils.forEach((p, i) => { p.position.x = (i ? 1 : -1) * 0.36 + tx * 0.06; p.position.y = 0.12 - ty * 0.05; });
    ants.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * -0.42 + Math.sin(t * 3 + i) * 0.1; a.rotation.x = Math.sin(t * 2.4 + i * 1.7) * 0.12; });
    wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (0.15 + Math.abs(Math.sin(t * 38)) * 0.55 * (R ? 0 : 1)); });
    abd.rotation.x = 0.18 + Math.sin(t * 2.2 + 0.6) * 0.05;
    armL.rotation.z = -0.25 + Math.sin(t * 2.2) * 0.08;
    armR.rotation.z = opts.wave === false ? 0.25 : 2.75 + Math.sin(t * 7) * 0.35;
    nextBlink -= dt; if (nextBlink <= 0) { blink = 0.14; nextBlink = 2.2 + Math.random() * 2.6; }
    const bl = blink > 0 ? 0.08 : 1; blink = Math.max(0, blink - dt);
    eyes.forEach((e) => { e.scale.y = 1.18 * bl; }); pupils.forEach((p) => { p.scale.y = 1.15 * bl; });
    renderer.render(scene, camera);
  };
  if (R) { root.rotation.y = 0.15; renderer.render(scene, camera); } else raf = requestAnimationFrame(frame);

  return {
    canvas: renderer.domElement,
    dispose() {
      alive = false; cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove); io?.disconnect();
      scene.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mm = m.material as THREE.Material | THREE.Material[] | undefined; if (mm) (Array.isArray(mm) ? mm : [mm]).forEach((x) => x.dispose()); });
      renderer.dispose(); renderer.forceContextLoss();
    },
  };
}
