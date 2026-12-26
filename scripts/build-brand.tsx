// Draws every file in /brand from the same components the shop uses: `npm run brand`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { renderToStaticMarkup } from "react-dom/server";
import { HouseSection } from "@/components/HouseSection";
import { Logo, MarkShapes } from "@/components/Logo";
import { ProductScene } from "@/components/ProductArt";
import { scents } from "@/prisma/seed-data";

const PALETTE = [
  ["Gypsum", "#F4F6F3", "Page background"],
  ["Shade", "#1B2440", "Text, buttons, logo"],
  ["Sky", "#BFDCE6", "Large calm areas"],
  ["Saffron", "#F5A300", "The breeze, highlights"],
  ["Palm", "#1F5A4C", "Success"],
  ["Henna", "#A1301F", "Warnings"],
] as const;
const [GYPSUM, SHADE, SKY, SAFFRON] = PALETTE.map(([, hex]) => hex);

/** WCAG contrast ratio between two colours. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const font = (family: string, file: string) =>
  `@font-face{font-family:"${family}";font-weight:400 700;src:url(data:font/woff2;base64,${readFileSync(`assets/fonts/${file}`).toString("base64")})}`;
const CSS = `
${font("Reem Kufi", "reem-kufi-latin-wght-normal.woff2")}
${font("Reem Kufi Arabic", "reem-kufi-arabic-wght-normal.woff2")}
${font("Instrument Sans", "instrument-sans-latin-wght-normal.woff2")}
:root{--font-display:"Reem Kufi","Reem Kufi Arabic"}
*{box-sizing:border-box;margin:0}
body{font-family:"Instrument Sans";color:${SHADE};background:${GYPSUM}}
h1,h2{font-family:var(--font-display);font-weight:500;line-height:1.08}
svg{display:block;overflow:visible}
.breeze{stroke-dasharray:46 210}`;

const scent = (slug: string) => scents.find((s) => s.slug === slug)!;

function CandlePost() {
  const majlis = scent("majlis");
  return (
    <div style={{ width: 1080, height: 1350, position: "relative", overflow: "hidden", background: majlis.colorPale }}>
      <svg viewBox="0 0 400 500" style={{ position: "absolute", inset: 0, width: 1080, height: 1350 }}>
        <rect y="470" width="400" height="30" fill={majlis.colorDeep} />
        <ProductScene type="CANDLE" scent={majlis} />
      </svg>
      <h1 style={{ position: "absolute", left: 72, top: 84, fontSize: 104, width: 560 }}>Oud, after the guests leave</h1>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 142, background: majlis.colorDeep, color: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 72px", fontSize: 34 }}>
        <span>Majlis Candle, 220 g</span>
        <Logo ink="#fff" className="logo" />
      </div>
    </div>
  );
}

function HousePost() {
  return (
    <div style={{ width: 1080, height: 1080, position: "relative", overflow: "hidden", background: SKY }}>
      <h1 style={{ position: "absolute", left: 72, top: 72, fontSize: 112 }}>One breeze,<br />six rooms</h1>
      <div style={{ position: "absolute", right: 72, top: 84 }}><Logo className="logo" /></div>
      <div style={{ position: "absolute", left: 40, bottom: 0, width: 1000 }}><HouseSection scents={scents} linked={false} /></div>
    </div>
  );
}

function NotesStory() {
  const rain = scent("courtyard-rain");
  const bands = [
    ["First ten minutes", rain.topNotes, rain.colorPale, SHADE, "64px", 520],
    ["The next hour", rain.heartNotes, rain.colorMid, SHADE, "64px", 560],
    ["What stays in the room", rain.baseNotes, rain.colorDeep, "#fff", "250px", 840],
  ] as const;
  return (
    <div style={{ width: 1080, height: 1920, position: "relative", overflow: "hidden" }}>
      {bands.map(([when, what, background, color, bottom, height]) => (
        <div key={when} style={{ height, background, color, padding: `0 72px ${bottom} 300px`, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
          <p style={{ fontSize: 36 }}>{when}</p>
          <h2 style={{ fontSize: 72, marginTop: 8 }}>{what}</h2>
        </div>
      ))}
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <path d="M-40 430 H90 Q160 430 160 500 V1660 Q160 1730 230 1730 H1120" fill="none" stroke={SAFFRON} strokeWidth="30" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 72, top: 150 }}>
        <h1 style={{ fontSize: 120 }}>Courtyard Rain</h1>
      </div>
      <div style={{ position: "absolute", left: 300, bottom: 72 }}><Logo ink="#fff" className="logo" /></div>
    </div>
  );
}

function UsagePage() {
  const section = { fontSize: 19, marginBottom: 8 } as const;
  return (
    <div style={{ width: 794, height: 1122, padding: 48, fontSize: 12.5, lineHeight: 1.5 }}>
      <style>{`ul{padding-left:16px}li{margin-bottom:4px}`}</style>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Logo arabic className="usage-logo" />
        <p>Usage rules, one page. Fictional brand for a portfolio project.</p>
      </div>
      <p style={{ fontSize: 17, margin: "20px 0 22px", maxWidth: 620 }}>
        A malqaf is a windcatcher: a tower that brings the breeze down into a house. The brand shows air moving through rooms.
      </p>

      <h2 style={section}>Logo</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1.7fr", gap: 14, marginBottom: 22 }}>
        {([[GYPSUM, SHADE], [SKY, SHADE], [SHADE, "#FFFFFF"]] as const).map(([background, ink]) => (
          <div key={background} style={{ background, border: "1px solid #CFD5D6", height: 112, display: "grid", placeItems: "center" }}>
            <Logo ink={ink} className="usage-logo-small" />
          </div>
        ))}
        <ul>
          <li>Keep clear space equal to the tower&apos;s width on all sides.</li>
          <li>Smallest size: 96 px wide with the name, 20 px for the mark alone.</li>
          <li>The tower is Shade or white. The breeze is always Saffron.</li>
          <li>Do not flip, tilt, outline, or place it on a scent&apos;s mid colour.</li>
        </ul>
      </div>

      <h2 style={section}>Colour</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10 }}>
        {PALETTE.map(([name, hex, use]) => (
          <div key={name}>
            <div style={{ background: hex, height: 54, border: "1px solid #CFD5D6" }} />
            <strong>{name}</strong><br />{hex}<br />{use}
          </div>
        ))}
      </div>
      <p style={{ margin: "10px 0 14px" }}>
        Contrast with Shade text: Gypsum {contrast(GYPSUM, SHADE).toFixed(1)}:1, Sky {contrast(SKY, SHADE).toFixed(1)}:1, Saffron {contrast(SAFFRON, SHADE).toFixed(1)}:1.
        Never set Saffron text on Gypsum ({contrast(SAFFRON, GYPSUM).toFixed(1)}:1). Text needs at least 4.5:1.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10, marginBottom: 22 }}>
        {scents.map((s) => (
          <div key={s.slug}>
            <div style={{ display: "flex", height: 26 }}>
              {[s.colorDeep, s.colorMid, s.colorPale].map((c) => <div key={c} style={{ background: c, flex: 1 }} />)}
            </div>
            {s.name}
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>
        <div>
          <h2 style={section}>Type</h2>
          <p style={{ fontFamily: "var(--font-display)", fontSize: 32, lineHeight: 1.2 }}>Reem Kufi <span dir="rtl">ريم كوفي</span></p>
          <p style={{ marginBottom: 8 }}>Medium, for headings and scent names in both scripts. Never below 18 px.</p>
          <p style={{ fontSize: 22 }}>Instrument Sans</p>
          <p>Regular and Medium, for everything else. Both fonts are free under the SIL Open Font License 1.1.</p>
        </div>
        <div>
          <h2 style={section}>The breeze</h2>
          <svg viewBox="0 0 330 70" style={{ width: "100%", marginBottom: 6 }}>
            <path d="M-10 14 H120 Q146 14 146 35 Q146 56 172 56 H340" fill="none" stroke={SAFFRON} strokeWidth="9" />
          </svg>
          <ul>
            <li>One line that enters, turns with round corners, and leaves the frame.</li>
            <li>It never crosses words or forms loops.</li>
          </ul>
        </div>
        <div>
          <h2 style={section}>Pictures</h2>
          <ul>
            <li>Flat drawings in one scent&apos;s three colours, plus Shade and Saffron.</li>
            <li>One tall slot of light falls on the wall behind the product.</li>
          </ul>
        </div>
        <div>
          <h2 style={section}>Words</h2>
          <ul>
            <li>Name a place or a moment: &quot;Shutters closed at midday.&quot;</li>
            <li>List real notes. Make no health or mood promises.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

const page = (node: React.ReactNode) =>
  `<!doctype html><meta charset="utf-8"><style>${CSS}
  .logo{height:72px}.usage-logo{height:56px}.usage-logo-small{height:40px}</style>${renderToStaticMarkup(node)}`;

mkdirSync("brand/logo", { recursive: true });
mkdirSync("brand/social", { recursive: true });

const standalone = (node: React.ReactNode) => `${renderToStaticMarkup(node)}\n`;
const logos = {
  "malqaf-logo": <Logo ink={SHADE} />,
  "malqaf-logo-reversed": <Logo ink="#FFFFFF" />,
  "malqaf-logo-bilingual": <Logo ink={SHADE} arabic />,
  "malqaf-mark": <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Malqaf"><MarkShapes ink={SHADE} /></svg>,
};
for (const [name, node] of Object.entries(logos)) writeFileSync(`brand/logo/${name}.svg`, standalone(node));

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const tab = await browser.newPage();
const posts = [
  ["1-candle-post", <CandlePost key="1" />, 1080, 1350],
  ["2-house-post", <HousePost key="2" />, 1080, 1080],
  ["3-notes-story", <NotesStory key="3" />, 1080, 1920],
] as const;
for (const [name, node, width, height] of posts) {
  await tab.setViewportSize({ width, height });
  await tab.setContent(page(node));
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path: `brand/social/${name}.png` });
}
await tab.setContent(page(<UsagePage />));
await tab.evaluate(() => document.fonts.ready);
await tab.pdf({ path: "brand/usage-rules.pdf", format: "A4", printBackground: true });
await tab.setViewportSize({ width: 794, height: 1123 });
await tab.screenshot({ path: "brand/usage-rules.png" });
await browser.close();
console.log("Brand files written to /brand");
