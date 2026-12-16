// frontend/scripts/render-logo.cjs — Exporte les PNG du logo (assets/, app/icon.png, app/apple-icon.png) depuis le SVG du site
/*
 * Pourquoi ce script : Canva gratuit n'exporte pas de PNG à fond transparent (option payante)
 * et le projet n'utilise aucun service payant. On part donc du SVG fidèle de
 * src/components/brand/logo.tsx, tel que le site l'affiche : le script le récupère dans la
 * page, le recolore grâce à ses attributs data-part et Chromium le photographie sans fond.
 * Un seul dessin fait foi : modifier logo.tsx puis relancer ce script suffit.
 *
 * Prérequis : le site tourne sur http://localhost:3000 (pnpm build && pnpm start) et
 * Playwright est installé avec Chromium (npx playwright install chromium).
 * Usage, depuis frontend/ :  node scripts/render-logo.cjs
 */
const path = require("node:path");
const { chromium } = require("playwright");

const SITE = process.env.SITE_URL ?? "http://localhost:3000";
const ROOT = path.resolve(__dirname, "..", "..");

const COLORS = {
  ink: "#0b0a0d", // quasi-noir de la DA (fond du site)
  white: "#ffffff",
  orange: "#ff6a13",
  violet: "#7a6caf",
};

/** Chaque fichier : sa taille, ce qu'il montre, ses couleurs et son fond. */
const OUTPUTS = [
  // Logo complet pour fond clair (README, documents) : barres et « Waves » quasi-noirs
  { file: "assets/logo.png", width: 1024, name: true, bars: COLORS.ink, word: COLORS.ink },
  // Même logo pour fond sombre (le site, le README en thème sombre)
  {
    file: "assets/logo-white.png",
    width: 1024,
    name: true,
    bars: COLORS.white,
    word: COLORS.white,
  },
  // Icône seule, carrée
  { file: "assets/logo-icon.png", width: 1024, square: true, bars: COLORS.ink },
  // Icône d'onglet : sur une pastille sombre arrondie, lisible sur tous les navigateurs
  { file: "frontend/src/app/icon.png", width: 512, square: true, bars: COLORS.white, tile: 22 },
  // Icône iOS : fond plein (iOS arrondit lui-même les coins et n'aime pas la transparence)
  {
    file: "frontend/src/app/apple-icon.png",
    width: 180,
    square: true,
    bars: COLORS.white,
    tile: 0,
  },
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 1400 } });
  await page.goto(SITE, { waitUntil: "networkidle" });

  // Le SVG exact du logo affiché dans l'en-tête, et la police des titres déjà chargée par le site
  const svg = await page
    .locator('header svg[viewBox="0 0 230 185"]')
    .first()
    .evaluate((el) => {
      const copy = el.cloneNode(true);
      copy.removeAttribute("class");
      copy.querySelectorAll("[class]").forEach((node) => node.removeAttribute("class"));
      return copy.outerHTML;
    });
  await page.evaluate(() => document.fonts.ready);

  for (const out of OUTPUTS) {
    await page.evaluate(
      ({ svg, out, colors }) => {
        const tile = out.tile !== undefined;
        document.body.innerHTML = `
          <style>
            html, body { background: transparent !important; margin: 0; display: block !important; }
            #art { display: inline-flex; width: max-content; align-items: center; box-sizing: border-box; }
            #art svg { display: block; flex: none; }
            #art [data-part="bar"] { fill: ${out.bars}; }
            #art [data-part="tip"] { fill: ${colors.violet}; }
            #art [data-part="pin"] { fill: ${colors.orange}; stroke: ${colors.orange}; }
            #art .word { font-family: var(--font-bricolage); font-weight: 700; letter-spacing: -0.02em;
                         line-height: 1; white-space: nowrap; color: ${out.word}; }
            #art .word span { color: ${colors.orange}; }
          </style>
          <div id="art"></div>`;
        const art = document.getElementById("art");
        art.insertAdjacentHTML("beforeend", svg);
        const icon = art.querySelector("svg");
        if (out.square) {
          // Icône centrée dans un carré, avec une marge (plus grande sur pastille)
          const side = out.width;
          const inner = side * (tile ? 0.78 : 0.84);
          art.style.cssText = `width:${side}px;height:${side}px;justify-content:center;${
            tile ? `background:${colors.ink};border-radius:${(side * out.tile) / 100}px;` : ""
          }`;
          icon.setAttribute("width", String(inner));
          icon.setAttribute("height", String((inner * 185) / 230));
        } else {
          // Proportions du design Canva : nom haut d'environ 0,57 fois l'icône, écart de 41/185
          const h = 185;
          icon.setAttribute("height", String(h));
          icon.setAttribute("width", String(230));
          art.style.gap = `${(41 / 185) * h}px`;
          art.style.padding = "40px";
          art.insertAdjacentHTML(
            "beforeend",
            `<div class="word" style="font-size:${0.6 * h}px">Waves<span>Finder</span></div>`,
          );
          // Mise à l'échelle pour obtenir la largeur voulue (zoom : rendu vectoriel, pas d'image floue)
          const k = out.width / art.getBoundingClientRect().width;
          art.style.zoom = String(k);
        }
      },
      { svg, out, colors: COLORS },
    );
    const target = path.join(ROOT, out.file);
    await page.locator("#art").screenshot({ path: target, omitBackground: true });
    console.log("écrit", out.file);
  }

  await browser.close();
})().catch((error) => {
  console.error("Échec :", error.message);
  process.exit(1);
});
