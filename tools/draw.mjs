// Draws the elevation: irregular lines of light that gather into a fluted wall.
// Deterministic. Run: node tools/draw.mjs
import { writeFileSync } from "node:fs";
const out = new URL("../assets/", import.meta.url).pathname;
const smooth = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const r = n => +n.toFixed(1);

function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

function draw({ count, fill, hair, seed }) {
  const rand = rng(seed), pitch = 1000 / count, flute = pitch * fill, steps = 18;
  // Irregular arrival: each line is displaced from its final place, without crossing its neighbours.
  const top = Array.from({ length: count }, (_, i) => (i + 0.5 + (rand() - 0.5) * 4) * pitch).sort((a, b) => a - b);
  let descent = "", lit = "", shade = "", wall = "", wallLit = "", wallShade = "";
  for (let i = 0; i < count; i++) {
    const end = (i + 0.5) * pitch, start = top[i], born = rand() * 0.22;
    const L = [], R = [];
    for (let k = 0; k <= steps; k++) {
      const t = born + (1 - born) * (k / steps);
      const x = start + (end - start) * smooth(0.12, 0.86, t);
      const w = hair + (flute - hair) * Math.pow(smooth(0.8, 1, t), 1.6);
      L.push(`${r(x - w / 2)} ${r(t * 1000)}`); R.unshift(`${r(x + w / 2)} ${r(t * 1000)}`);
    }
    descent += `M${L.join("L")}L${R.join("L")}Z`;
    // Light falls from the left: a lit edge and a shaded edge turn each line into a pier.
    const edge = (from, to) => {
      const l = [], q = [];
      for (let k = 0; k <= 6; k++) {
        const t = 0.8 + 0.2 * (k / 6), x = start + (end - start) * smooth(0.12, 0.86, t);
        const w = hair + (flute - hair) * Math.pow(smooth(0.8, 1, t), 1.6);
        l.push(`${r(x + w * from)} ${r(t * 1000)}`); q.unshift(`${r(x + w * to)} ${r(t * 1000)}`);
      }
      return `M${l.join("L")}L${q.join("L")}Z`;
    };
    lit += edge(-0.5, -0.24); shade += edge(0.14, 0.5);
    const bar = (from, to) => `M${r(end + flute * from)} 0H${r(end + flute * to)}V10H${r(end + flute * from)}Z`;
    wallLit += bar(-0.5, -0.24); wallShade += bar(0.14, 0.5);
    wall += `M${r(end - flute / 2)} 0H${r(end + flute / 2)}V10H${r(end - flute / 2)}Z`;
  }
  const head = h => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 ${h}" preserveAspectRatio="none">`;
  return {
    descent: `${head(1000)}<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2B5C7E" stop-opacity="0"/><stop offset=".2" stop-color="#2B5C7E" stop-opacity=".2"/><stop offset=".78" stop-color="#2B5C7E" stop-opacity=".22"/><stop offset=".93" stop-color="#1D3B50" stop-opacity=".85"/><stop offset="1" stop-color="#2A4456"/></linearGradient><linearGradient id="h" x1="0" y1="800" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7FA0B5" stop-opacity="0"/><stop offset="1" stop-color="#7FA0B5"/></linearGradient><linearGradient id="s" x1="0" y1="800" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0E1922" stop-opacity="0"/><stop offset="1" stop-color="#0E1922"/></linearGradient></defs><path fill="url(#g)" d="${descent}"/><path fill="url(#h)" d="${lit}"/><path fill="url(#s)" d="${shade}"/></svg>\n`,
    wall: `${head(10)}<path fill="#2A4456" d="${wall}"/><path fill="#7FA0B5" d="${wallLit}"/><path fill="#0E1922" d="${wallShade}"/></svg>\n`,
  };
}
for (const [name, o] of Object.entries({
  wide: { count: 64, fill: 0.7, hair: 0.7, seed: 1423 },
  tall: { count: 26, fill: 0.7, hair: 2.2, seed: 977 },
})) {
  const d = draw(o);
  writeFileSync(`${out}descent-${name}.svg`, d.descent);
  writeFileSync(`${out}wall-${name}.svg`, d.wall);
}
