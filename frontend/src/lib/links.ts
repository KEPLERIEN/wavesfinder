// frontend/src/lib/links.ts — Reconnaît la plateforme d'un lien collé (même liste blanche que le back)
/*
 * Copie volontaire de backend/src/wavesfinder/engine/links.py : on compare l'hôte ENTIER
 * (jamais un « contient », qui laisserait passer tiktok.com.attaquant.example). Le front s'en
 * sert pour afficher l'icône et lancer l'analyse dès le collage ; le back revérifie toujours.
 */
import type { Platform } from "@/lib/api";

export type LinkPlatform = Extract<Platform, "tiktok" | "youtube" | "instagram">;

const HOSTS: Record<string, LinkPlatform> = {
  "tiktok.com": "tiktok",
  "www.tiktok.com": "tiktok",
  "m.tiktok.com": "tiktok",
  "vm.tiktok.com": "tiktok",
  "vt.tiktok.com": "tiktok",
  "youtube.com": "youtube",
  "www.youtube.com": "youtube",
  "m.youtube.com": "youtube",
  "music.youtube.com": "youtube",
  "youtu.be": "youtube",
  "instagram.com": "instagram",
  "www.instagram.com": "instagram",
};

export const platformLabels: Record<Platform, string> = {
  tiktok: "TikTok",
  youtube: "YouTube",
  instagram: "Instagram",
  upload: "Fichier déposé",
  other: "Autre",
};

/** Plateforme d'un lien http(s) si son hôte est connu (et activé, si `enabled` est fourni). */
export function detectPlatform(value: string, enabled?: readonly string[]): LinkPlatform | null {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  const platform = HOSTS[url.hostname.toLowerCase()] ?? null;
  if (platform && enabled && !enabled.includes(platform)) return null;
  return platform;
}
