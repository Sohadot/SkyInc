// Static checks. Run: node tests/check.mjs
import { readFileSync, existsSync, statSync } from "node:fs";
const root = new URL("..", import.meta.url).pathname;
const read = f => readFileSync(root + f, "utf8");
const html = read("index.html"), css = read("assets/site.css");
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const body = html.slice(html.indexOf("<body"));
const text = body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replace(/ ([.,])/g, "$1");

for (const t of [
  "SkyInc.si", "Superintelligence, Incorporated.", "Give the limitless a form.",
  "To incorporate is to give something a body. SkyInc.si is a name for the institution that gives superintelligence its own.",
  "Explore the acquisition.", "Write to Sohadot", "Secure acquisition via escrow", "Intelligence Beyond Horizons.",
  "Buyer and seller agree the terms in writing.", "The buyer places the payment with an independent escrow service.",
  "The domain is transferred through its registrar, with the consent of both parties.",
  "Once the agreed transfer and inspection conditions are met, the escrow service releases the payment according to its terms.",
  "The escrow service, its fees and its conditions are agreed by both parties beforehand. No payment is taken on this website.",
  "The name SkyInc.si and its conceptual identity are offered for acquisition. Write to Sohadot to discuss terms. Transfer can be arranged through an independent escrow service, by mutual agreement.",
]) ok(text.includes(t), "approved copy: " + t.slice(0, 60));
ok(html.includes("<footer class=\"base\">\n<p>SkyInc.si is an independent digital asset owned and developed by Sohadot. It is offered as a name and conceptual identity, not as an operating company, and has no connection to any other entity.</p>\n</footer>"), "footer disclosure verbatim");
ok(!/escrow\.com|executive order|government|official|guarantee|valuation|[$€£]\s?\d|our (team|platform|product|clients)/i.test(html), "no unverified claim, price or named escrow provider");

const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
ok(new Set(ids).size === ids.length, "unique ids");
ok([...html.matchAll(/href="#([^"]+)"/g)].every(m => ids.includes(m[1])), "every anchor has a target");
ok((html.match(/<h1\b/g) || []).length === 1 && (html.match(/<main\b/g) || []).length === 1, "one h1, one main");
ok([...html.matchAll(/mailto:([^?"]+)/g)].every(m => m[1] === "agent@sohadot.com"), "one contact address");

const meta = k => (html.match(new RegExp(`<meta (?:property|name)="${k}" content="([^"]*)"`)) || [])[1];
const img = "https://skyinc.si/assets/social-card.png";
for (const [k, v] of Object.entries({ "og:url": "https://skyinc.si/", "og:image": img, "og:image:secure_url": img, "og:image:type": "image/png", "og:image:width": "1200", "og:image:height": "630", "twitter:card": "summary_large_image", "twitter:image": img })) ok(meta(k) === v, "meta " + k);
for (const k of ["description", "og:title", "og:description", "og:image:alt", "twitter:title", "twitter:description", "twitter:image:alt"]) ok(meta(k), "meta " + k + " present");
ok(html.includes('rel="canonical" href="https://skyinc.si/"'), "canonical");
const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
ok(graph.filter(g => g["@type"] === "Organization").every(g => g.name === "Sohadot") && !JSON.stringify(graph).includes('"Offer"'), "structured data: SkyInc.si is not an organization, no offer");

ok(!/<script(?! type="application\/ld\+json")/.test(html) && !/\son\w+=/.test(html), "no executable script");
ok(!/url\(["']?(https?:)?\/\//.test(css) && !/<(?:link|img|script)[^>]+(?:src|href)="https?:\/\/(?!skyinc\.si)/.test(html), "no third-party resources");
for (const m of css.matchAll(/url\(([^)]+)\)/g)) ok(existsSync(root + "assets/" + m[1]), "file " + m[1]);
for (const f of ["404.html", "robots.txt", "sitemap.xml", ".well-known/security.txt", "assets/favicon.svg", "assets/fonts/OFL-Marcellus.txt", "assets/fonts/OFL-SourceSans3.txt"]) ok(existsSync(root + f), "file " + f);
const png = readFileSync(root + "assets/social-card.png");
ok(png.subarray(1, 4).toString() === "PNG" && png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630, "social card is a 1200x630 PNG");
ok(statSync(root + "assets/social-card.png").size < 600000, "social card under 600 KB");
console.log(fails ? `${fails} check(s) failed` : "all checks passed");
process.exit(fails ? 1 : 0);
