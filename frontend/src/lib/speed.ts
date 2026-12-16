// frontend/src/lib/speed.ts — Vitesse d'un edit : type, libellés et couleur (interpolation OKLCH)
/*
 * Dans l'analyse, la couleur porte du sens : sped-up = orange, slowed = violet,
 * vitesse d'origine retrouvée = blanc pur, inconnue = gris. Plus l'edit est éloigné de x1.00,
 * plus la teinte est profonde. On interpole en OKLCH (et non en RGB) : dans cet espace, un
 * pas de 10 % change la couleur de façon perçue comme régulière, sans passer par des gris sales.
 */
import type { components } from "@/lib/api-schema";

export type Kind = components["schemas"]["FindOut"]["kind"];
export type Method = NonNullable<components["schemas"]["FindOut"]["method"]>;

// Même seuil que le back (engine/speed.py) : sous 1,5 % d'écart, c'est la vitesse d'origine
export const ORIGINAL_TOLERANCE = 0.015;
export const SPEED_MIN = 0.5;
export const SPEED_MAX = 2;

// Copie des tokens de globals.css : le canvas ne lit pas les variables CSS, il faut les valeurs
export const palette = {
  bg: "#0b0a0d",
  surface: "#141218",
  fg: "#f3f0f5",
  fgMuted: "#a39dad",
  orange: "#ff6a13",
  orangeLight: "#ff8a3d",
  orangeDeep: "#e04e08",
  violet: "#7a6caf",
  violetLight: "#a99fd6",
  violetDeep: "#4a3f73",
  match: "#ffffff",
  neutral: "#5e5a66",
} as const;

export function kindOf(speed: number | null | undefined): Kind {
  if (speed == null) return "unknown";
  if (Math.abs(speed - 1) < ORIGINAL_TOLERANCE) return "original";
  return speed > 1 ? "sped_up" : "slowed";
}

/** « x1.25 » : deux décimales, toujours, pour que la largeur ne change pas. */
export function formatSpeed(speed: number): string {
  return `x${speed.toFixed(2)}`;
}

/**
 * Nom de la méthode. resample = vitesse et hauteur changent ensemble (vinyle trop rapide) :
 * « nightcore » quand c'est accéléré, « daycore » quand c'est ralenti. tempo = time-stretch,
 * la hauteur ne bouge pas : « pitch conservé ».
 */
export function methodLabel(method: Method | null | undefined, kind: Kind): string | null {
  if (method === "tempo") return "pitch conservé";
  if (method === "resample") {
    if (kind === "sped_up") return "nightcore";
    if (kind === "slowed") return "daycore";
  }
  return null;
}

export const kindLabels: Record<Kind, string> = {
  sped_up: "Sped-up",
  slowed: "Slowed",
  original: "Vitesse d'origine",
  unknown: "Vitesse inconnue",
};

/** Texte du badge : « Sped-up x1.25 · nightcore », « Slowed x0.84 · pitch conservé »… */
export function speedBadgeLabel(speed: number | null | undefined, method?: Method | null): string {
  const kind = kindOf(speed);
  if (speed == null || kind === "original" || kind === "unknown") return kindLabels[kind];
  const how = methodLabel(method, kind);
  return `${kindLabels[kind]} ${formatSpeed(speed)}${how ? ` · ${how}` : ""}`;
}

// --- Couleurs ---

type Oklch = { l: number; c: number; h: number };

function hexToRgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255) as [number, number, number];
}

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const fromLinear = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

// Formules d'OKLab (Björn Ottosson, 2020), sRGB linéaire <-> OKLab
function hexToOklch(hex: string): Oklch {
  const [r, g, b] = hexToRgb(hex).map(toLinear) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: L, c: Math.hypot(A, B), h: (Math.atan2(B, A) * 180) / Math.PI };
}

function oklchToHex({ l: L, c, h }: Oklch): string {
  const A = c * Math.cos((h * Math.PI) / 180);
  const B = c * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return (
    "#" +
    rgb
      .map((v) => Math.round(Math.min(1, Math.max(0, fromLinear(v))) * 255))
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
  );
}

/** Mélange deux couleurs en OKLCH ; t = 0 donne `from`, t = 1 donne `to`. */
export function mixOklch(from: string, to: string, t: number): string {
  const a = hexToOklch(from);
  const b = hexToOklch(to);
  const k = Math.min(1, Math.max(0, t));
  // Teinte : on prend le plus court chemin sur le cercle (350° -> 10° passe par 0°, pas par 180°)
  let dh = b.h - a.h;
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  return oklchToHex({ l: a.l + (b.l - a.l) * k, c: a.c + (b.c - a.c) * k, h: a.h + dh * k });
}

// Échelles à trois arrêts : clair près de x1.00, profond aux extrêmes
const SPED_UP_STOPS = [
  [1.05, palette.orangeLight],
  [1.25, palette.orange],
  [1.45, palette.orangeDeep],
] as const;
const SLOWED_STOPS = [
  [0.95, palette.violetLight],
  [0.83, palette.violet],
  [0.7, palette.violetDeep],
] as const;

function scale(stops: readonly (readonly [number, string])[], x: number): string {
  const [first, mid, last] = stops;
  // Les arrêts sont rangés en s'éloignant de x1.00 ; `d` mesure cet éloignement
  const d = (v: number) => Math.abs(v - 1);
  if (d(x) <= d(first[0])) return first[1];
  if (d(x) >= d(last[0])) return last[1];
  if (d(x) <= d(mid[0])) {
    return mixOklch(first[1], mid[1], (d(x) - d(first[0])) / (d(mid[0]) - d(first[0])));
  }
  return mixOklch(mid[1], last[1], (d(x) - d(mid[0])) / (d(last[0]) - d(mid[0])));
}

/** Couleur d'une vitesse pour les formes (waveform, cases, pastilles). */
export function speedColor(speed: number | null | undefined): string {
  const kind = kindOf(speed);
  if (speed == null || kind === "unknown") return palette.neutral;
  if (kind === "original") return palette.match;
  return kind === "sped_up" ? scale(SPED_UP_STOPS, speed) : scale(SLOWED_STOPS, speed);
}

/**
 * Couleur d'une vitesse pour du TEXTE : toujours lisible sur fond sombre (AA).
 * Le violet profond ne l'est pas : le texte slowed reste en violet clair.
 */
export function speedTextColor(speed: number | null | undefined): string {
  const kind = kindOf(speed);
  if (kind === "sped_up") return speed! >= 1.3 ? palette.orange : palette.orangeLight;
  if (kind === "slowed") return palette.violetLight;
  if (kind === "original") return palette.match;
  return palette.fgMuted;
}
