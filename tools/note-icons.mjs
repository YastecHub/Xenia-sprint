// Draws the concept icons used in the study notes, as small PNGs in private-assets/fonts/i-*.png.
// Run: ICONS=<folder holding the unpacked @iconify-json packages> node tools/note-icons.mjs
// Glyphs: Health Icons (MIT) and Material Design Icons (Apache 2.0); cell parts are drawn here.
import sharp from "sharp";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const dir = process.env.ICONS;
const set = (p) => JSON.parse(readFileSync(`${dir}/${p}/package/icons.json`, "utf8"));
const health = set("iconify-json-healthicons-1.2.19"), mdi = set("iconify-json-mdi-1.2.3");

const HUE = { red: ["#ffe3e1", "#d93a34"], blue: ["#dff1ff", "#1479b8"], green: ["#e2f6da", "#3a8f1c"], purple: ["#efe6ff", "#7a45c9"], gold: ["#fff3c9", "#b07c00"], orange: ["#ffead6", "#d2640a"], teal: ["#d9f5f1", "#0f8a7e"], pink: ["#ffe3f0", "#c93a7c"] };
const G = { // name: [set, glyph, hue]
  heart: ["h", "heart-organ", "red"], lungs: ["h", "lungs", "pink"], kidneys: ["h", "kidneys", "red"], brain: ["m", "brain", "pink"], stomach: ["h", "stomach", "orange"], liver: ["h", "liver", "orange"],
  intestine: ["h", "intestine", "pink"], bone: ["m", "bone", "gold"], tooth: ["h", "tooth", "blue"], eye: ["m", "eye", "blue"], ear: ["h", "ear", "orange"], blood: ["h", "blood-cells", "red"], drop: ["m", "water", "red"],
  vessel: ["h", "blood-vessel", "red"], microscope: ["m", "microscope", "purple"], pancreas: ["h", "pancreas", "gold"], thyroid: ["h", "thyroid", "purple"], spleen: ["h", "spleen", "purple"], bladder: ["h", "bladder", "gold"],
  lymph: ["h", "lymph-nodes", "green"], skull: ["m", "skull", "gold"], skeleton: ["h", "skeleton", "gold"], syringe: ["m", "needle", "blue"], pill: ["m", "pill", "red"], enzyme: ["h", "enzyme", "teal"], sugar: ["h", "sugar", "orange"],
  egg: ["h", "egg-cell", "pink"], baby: ["m", "baby-face-outline", "pink"], bacteria: ["m", "bacteria", "green"], virus: ["m", "virus", "purple"], dna: ["m", "dna", "blue"], heartbeat: ["m", "heart-pulse", "red"],
  atom: ["m", "atom", "blue"], molecule: ["m", "molecule", "teal"], flask: ["m", "flask", "purple"], tube: ["m", "test-tube", "teal"], magnet: ["m", "magnet", "red"], bolt: ["m", "lightning-bolt", "gold"], wave: ["m", "sine-wave", "blue"],
  heat: ["m", "thermometer", "red"], balance: ["m", "scale-balance", "purple"], speed: ["m", "speedometer", "orange"], ruler: ["m", "ruler", "gold"], fx: ["m", "function-variant", "blue"], sigma: ["m", "sigma", "purple"],
  percent: ["m", "percent", "green"], calc: ["m", "calculator", "teal"], chart: ["m", "chart-line", "green"], angle: ["m", "angle-acute", "orange"], vector: ["m", "vector-line", "blue"], dice: ["m", "dice-5", "red"],
  book: ["m", "book-open-variant", "blue"], speech: ["m", "comment-quote", "purple"], letters: ["m", "alphabetical", "orange"], leaf: ["m", "leaf", "green"], sprout: ["m", "sprout", "green"], flower: ["m", "flower", "pink"],
  tree: ["m", "tree", "green"], seed: ["m", "seed", "gold"], fish: ["m", "fish", "blue"], bug: ["m", "bug", "green"], paw: ["m", "paw", "orange"], bird: ["m", "bird", "teal"], earth: ["m", "earth", "green"], water: ["m", "water", "blue"],
  fire: ["m", "fire", "orange"], sun: ["m", "white-balance-sunny", "gold"], car: ["m", "car-side", "blue"], rocket: ["m", "rocket-launch", "red"], weight: ["m", "weight", "purple"], clock: ["m", "clock-outline", "teal"],
  air: ["m", "weather-windy", "blue"], bulb: ["m", "lightbulb-on", "gold"], shapes: ["m", "shape", "purple"], matrix: ["m", "matrix", "teal"], spin: ["m", "rotate-orbit", "orange"], people: ["m", "account-group", "orange"],
  recycle: ["m", "recycle", "green"], food: ["m", "food-apple", "red"], muscle: ["m", "arm-flex", "red"], hand: ["m", "hand-back-right", "orange"], foot: ["m", "foot-print", "orange"], money: ["m", "cash-multiple", "green"],
  gas: ["m", "gas-cylinder", "teal"], radiation: ["m", "radioactive", "gold"], circuit: ["m", "resistor", "orange"], lens: ["m", "magnify", "blue"], shield: ["m", "shield-plus", "green"], warning: ["m", "alert-decagram", "red"],
  target: ["m", "target", "red"], steps: ["m", "stairs", "teal"], link: ["m", "link-variant", "blue"], key: ["m", "key-variant", "gold"], cube: ["m", "cube-outline", "purple"], gear: ["m", "cog", "teal"],
};
// Cell parts, drawn in colour on a 48 x 48 tile.
const C = {
  mitochondrion: ["orange", `<g transform="rotate(-25 24 24)"><ellipse cx="24" cy="24" rx="19" ry="11.5" fill="#f28a3c" stroke="#a9480c" stroke-width="1.8"/><path d="M8 24c0-5 3-8 5-7s0 8 3 8 2-9 5-9 1 13 4 13 2-13 5-13 2 10 5 10 2-6 4-6 2 3 1 5c-2 5-9 8-16 8S8 29 8 24z" fill="#ffd9ae" stroke="#a9480c" stroke-width="1.4" stroke-linejoin="round"/></g>`],
  nucleus: ["purple", `<circle cx="24" cy="24" r="18" fill="#c9a6f5" stroke="#5a2ea6" stroke-width="2" stroke-dasharray="9 2"/><circle cx="28" cy="27" r="7" fill="#6a37b8"/><path d="M13 20c3-5 7 3 10-2s7-2 9 1M12 29c4-1 3 5 8 5" fill="none" stroke="#5a2ea6" stroke-width="1.8" stroke-linecap="round"/>`],
  rer: ["teal", `<g fill="none" stroke="#0f8a7e" stroke-width="4.5" stroke-linecap="round"><path d="M9 13c10-6 20 6 30 0"/><path d="M9 24c10-6 20 6 30 0"/><path d="M9 35c10-6 20 6 30 0"/></g><g fill="#7a45c9"><circle cx="12" cy="7" r="1.9"/><circle cx="21" cy="8" r="1.9"/><circle cx="31" cy="12" r="1.9"/><circle cx="15" cy="17" r="1.9"/><circle cx="26" cy="21" r="1.9"/><circle cx="36" cy="19" r="1.9"/><circle cx="12" cy="29" r="1.9"/><circle cx="22" cy="29" r="1.9"/><circle cx="32" cy="33" r="1.9"/><circle cx="18" cy="39" r="1.9"/><circle cx="38" cy="29" r="1.9"/></g>`],
  ser: ["teal", `<g fill="none" stroke="#14a394" stroke-width="5" stroke-linecap="round"><path d="M10 12c14-2 2 14 16 12s4 14 14 12"/><path d="M8 28c10-2 6 12 16 9"/><path d="M24 10c12-2 6 12 16 9"/></g>`],
  golgi: ["pink", `<g fill="none" stroke="#c93a7c" stroke-width="4.6" stroke-linecap="round"><path d="M8 15q16 9 32 0"/><path d="M10 23q14 9 28 0"/><path d="M13 31q11 8 22 0"/></g><g fill="#ef8ab8" stroke="#c93a7c" stroke-width="1.4"><circle cx="39" cy="34" r="4"/><circle cx="10" cy="36" r="3"/><circle cx="33" cy="42" r="2.6"/></g>`],
  lysosome: ["green", `<circle cx="24" cy="24" r="17" fill="#a9dd8f" stroke="#2f7a14" stroke-width="2"/><g fill="#2f7a14"><circle cx="18" cy="19" r="4"/><circle cx="30" cy="18" r="2.4"/><circle cx="29" cy="30" r="5"/><circle cx="17" cy="31" r="2.6"/><circle cx="24" cy="24" r="1.6"/></g>`],
  ribosome: ["purple", `<ellipse cx="24" cy="19" rx="16" ry="11" fill="#a779e8" stroke="#5a2ea6" stroke-width="1.8"/><ellipse cx="24" cy="33" rx="12" ry="7.5" fill="#d2b8f7" stroke="#5a2ea6" stroke-width="1.8"/><path d="M4 28c8 4 32 4 40-1" fill="none" stroke="#d93a34" stroke-width="2.2" stroke-linecap="round"/>`],
  membrane: ["gold", `<g stroke="#b07c00" stroke-width="1.6" fill="none">${[6, 14, 22, 30, 38].map((x) => `<path d="M${x + 1} 16q3 4 0 8M${x + 5} 16q-3 4 0 8M${x + 1} 32q3-4 0-8M${x + 5} 32q-3-4 0-8"/>`).join("")}</g><g fill="#ffcc1f" stroke="#b07c00" stroke-width="1.2">${[6, 14, 22, 30, 38].map((x) => `<circle cx="${x + 3}" cy="13" r="3.6"/><circle cx="${x + 3}" cy="35" r="3.6"/>`).join("")}</g><ellipse cx="25" cy="24" rx="5" ry="14" fill="#7a45c9" opacity=".85"/>`],
  chloroplast: ["green", `<ellipse cx="24" cy="24" rx="20" ry="12" fill="#8fd16a" stroke="#2f7a14" stroke-width="2"/><g fill="#2f7a14">${[11, 20, 29].map((x) => [19, 23, 27].map((y) => `<rect x="${x}" y="${y}" width="7" height="2.8" rx="1.4"/>`).join("")).join("")}</g>`],
  vacuole: ["blue", `<rect x="6" y="8" width="36" height="32" rx="8" fill="#bfe6a8" stroke="#2f7a14" stroke-width="2"/><path d="M15 15c10-6 24 1 20 11s-9 10-16 8-11-13-4-19z" fill="#9fd4ff" stroke="#1479b8" stroke-width="1.8"/><circle cx="12" cy="33" r="3" fill="#6a37b8"/>`],
  cell: ["blue", `<path d="M24 5c12 0 19 8 19 18S36 43 23 43 5 35 5 24 12 5 24 5z" fill="#c9e8ff" stroke="#1479b8" stroke-width="2.2"/><circle cx="21" cy="23" r="7.5" fill="#7a45c9"/><ellipse cx="34" cy="17" rx="4.5" ry="2.6" fill="#f28a3c"/><ellipse cx="32" cy="33" rx="4.5" ry="2.6" fill="#3a8f1c"/><circle cx="13" cy="33" r="2" fill="#1479b8"/><circle cx="14" cy="13" r="1.6" fill="#1479b8"/>`],
  chromosome: ["purple", `<g stroke="#7a45c9" stroke-width="7" stroke-linecap="round" fill="none"><path d="M14 8c3 8 7 12 10 16s7 8 10 16"/><path d="M34 8c-3 8-7 12-10 16s-7 8-10 16"/></g><circle cx="24" cy="24" r="3.6" fill="#ffcc1f"/>`],
  neuron: ["gold", `<g stroke="#b07c00" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M13 15 7 7M13 15 4 16M13 15l7-9M13 15l-6 9M16 18c8 8 12 12 24 18M40 36l5-3M40 36l3 7M40 36l-4 7"/></g><circle cx="14" cy="16" r="7" fill="#ffcc1f" stroke="#b07c00" stroke-width="2"/><circle cx="14" cy="16" r="2.4" fill="#7a45c9"/><g fill="#d9a400">${[[22, 24], [28, 28], [34, 32]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2.4" transform="rotate(37 ${x} ${y})"/>`).join("")}</g>`],
};
const tile = (bg, inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="168" height="168" viewBox="0 0 56 56"><rect width="56" height="56" rx="14" fill="${bg}"/>${inner}</svg>`;
mkdirSync("public/note-icons", { recursive: true });
const out = async (name, svg) => {
  writeFileSync(`private-assets/fonts/i-${name}.png`, await sharp(Buffer.from(svg)).png({ palette: true, quality: 90 }).toBuffer());   // for the notes PDFs
  writeFileSync(`public/note-icons/${name}.webp`, await sharp(Buffer.from(svg)).resize(96, 96).webp({ quality: 85 }).toBuffer());   // for the screens
};
for (const [name, [s, glyph, hue]] of Object.entries(G)) {
  const j = s === "h" ? health : mdi; const i = j.icons[glyph] ?? j.icons[j.aliases?.[glyph]?.parent];
  if (!i) { console.log("missing", name, glyph); continue; }
  const size = i.width ?? j.width ?? 24, [bg, fg] = HUE[hue];
  await out(name, tile(bg, `<svg x="9" y="9" width="38" height="38" viewBox="0 0 ${size} ${i.height ?? j.height ?? size}" color="${fg}">${i.body}</svg>`));
}
for (const [name, [hue, art]] of Object.entries(C)) await out(name, tile(HUE[hue][0], `<g transform="translate(4 4)">${art}</g>`));
console.log(Object.keys(G).length + Object.keys(C).length, "icons");
