// frontend/src/lib/format.ts — Mise en forme française des durées, tailles, débits et dates
const decimal = new Intl.NumberFormat("fr-FR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** 72.4 -> « 1:12 » (minutes:secondes, comme un lecteur audio). */
export function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** « 1:12 → 1:24 » ; null si le passage n'est pas connu. */
export function formatPassage(start?: number | null, end?: number | null): string | null {
  if (start == null || end == null) return null;
  return `${formatTime(start)} → ${formatTime(end)}`;
}

/** « m:ss » saisi dans un champ -> secondes ; null si vide, NaN si mal formé. */
export function parseTime(value: string): number | null {
  const text = value.trim();
  if (!text) return null;
  const match = /^(\d{1,3}):([0-5]\d)$/.exec(text) ?? /^(\d{1,4})$/.exec(text);
  if (!match) return Number.NaN;
  return match.length === 3 ? Number(match[1]) * 60 + Number(match[2]) : Number(match[1]);
}

/** 2_200_000 -> « 2,1 Mo » (unités françaises : octet, Ko, Mo). */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 ** 2) return `${decimal.format(bytes / 1024)} Ko`;
  return `${decimal.format(bytes / 1024 ** 2)} Mo`;
}

export const formatRate = (bytesPerSecond: number) => `${formatBytes(bytesPerSecond)}/s`;

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** « 1 déc. 2026 ». */
export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso));
}

/** Initiales pour le visuel généré d'une trouvaille sans pochette (« Poker Face » -> « PF »). */
export function initials(text: string): string {
  const letters = text
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, "")[0])
    .filter(Boolean);
  return (letters.slice(0, 2).join("") || "?").toUpperCase();
}
