// frontend/src/lib/find-form.ts — Formulaire d'une trouvaille : valeurs, validation zod (règles du contrat) et conversion
/*
 * Mêmes règles que le back (schemas.py), vérifiées AVANT l'envoi pour répondre tout de suite :
 * titre et artiste 1 à 200 caractères sans les espaces autour, note ≤ 1000, au plus 8 tags
 * de 1 à 32 caractères (minuscules, chiffres, tirets), vitesse 0.50 à 2.00, fin du passage
 * après le début, lien http(s) d'une source acceptée ou vide. Le back revérifie de toute façon :
 * ses erreurs (validation_error.fields) sont placées sous les mêmes champs.
 */
import { z } from "zod";
import type { Find, FindCreate } from "@/lib/api";
import { formatTime, parseTime } from "@/lib/format";
import { detectPlatform } from "@/lib/links";
import { SPEED_MAX, SPEED_MIN, type Method } from "@/lib/speed";

export const TAG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const MAX_TAGS = 8;
export const MAX_NOTE = 1000;

export type MethodChoice = Method | "unknown";

export type FindFormValues = {
  title: string;
  artist: string;
  source_url: string;
  speedKnown: boolean;
  edit_speed: number;
  method: MethodChoice;
  passage_start: string;
  passage_end: string;
  tags: string[];
  note: string;
  favorite: boolean;
};

export type FieldName = keyof FindFormValues;
export type FieldErrors = Partial<Record<FieldName, string>>;

export const emptyValues: FindFormValues = {
  title: "",
  artist: "",
  source_url: "",
  speedKnown: false,
  edit_speed: 1,
  method: "unknown",
  passage_start: "",
  passage_end: "",
  tags: [],
  note: "",
  favorite: false,
};

/** Valeurs de départ pour modifier une trouvaille existante. */
export function valuesFromFind(find: Find): FindFormValues {
  return {
    title: find.title,
    artist: find.artist,
    source_url: find.source_url ?? "",
    speedKnown: find.edit_speed != null,
    edit_speed: find.edit_speed ?? 1,
    method: find.method ?? "unknown",
    passage_start: find.passage_start != null ? formatTime(find.passage_start) : "",
    passage_end: find.passage_end != null ? formatTime(find.passage_end) : "",
    tags: find.tags ?? [],
    note: find.note ?? "",
    favorite: find.favorite,
  };
}

const text = (max: number, label: string) =>
  z.string().trim().min(1, `${label} est obligatoire.`).max(max, `${max} caractères au plus.`);

const schema = z.object({
  title: text(200, "Le titre"),
  artist: text(200, "L'artiste"),
  note: z.string().max(MAX_NOTE, `${MAX_NOTE} caractères au plus.`),
  tags: z.array(z.string().regex(TAG_PATTERN)).max(MAX_TAGS, `${MAX_TAGS} tags au plus.`),
  edit_speed: z.number().min(SPEED_MIN).max(SPEED_MAX),
});

/** Erreurs de validation, par champ (objet vide = tout va bien). */
export function validateFind(values: FindFormValues, platforms?: readonly string[]): FieldErrors {
  const errors: FieldErrors = {};
  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as FieldName;
      errors[field] ??= issue.message;
    }
  }
  // Règles croisées vérifiées à part : zod saute les raffinements dès qu'un champ est en erreur
  const url = values.source_url.trim();
  if (url && !detectPlatform(url, platforms)) {
    errors.source_url = "Ce lien ne vient pas d'une source acceptée.";
  }
  const start = parseTime(values.passage_start);
  const end = parseTime(values.passage_end);
  if (Number.isNaN(start)) errors.passage_start = "Format attendu : m:ss (ex. 1:12).";
  if (Number.isNaN(end)) errors.passage_end = "Format attendu : m:ss (ex. 1:24).";
  if (start != null && end != null && !Number.isNaN(start) && !Number.isNaN(end) && end <= start) {
    errors.passage_end = "La fin du passage doit être après son début.";
  }
  return errors;
}

/** Corps JSON envoyé au back (création ; la modification envoie les mêmes champs). */
export function toPayload(values: FindFormValues): FindCreate {
  const start = parseTime(values.passage_start);
  const end = parseTime(values.passage_end);
  return {
    title: values.title.trim(),
    artist: values.artist.trim(),
    source_url: values.source_url.trim() || null,
    edit_speed: values.speedKnown ? Math.round(values.edit_speed * 100) / 100 : null,
    method: values.method === "unknown" ? null : values.method,
    passage_start: start,
    passage_end: end,
    note: values.note.trim() || null,
    tags: values.tags,
    favorite: values.favorite,
  };
}

/** Recrée une trouvaille supprimée à l'identique (bouton « Annuler » du toast). */
export function payloadFromFind(find: Find): FindCreate {
  return {
    title: find.title,
    artist: find.artist,
    source_url: find.source_url ?? null,
    edit_speed: find.edit_speed ?? null,
    method: find.method ?? null,
    passage_start: find.passage_start ?? null,
    passage_end: find.passage_end ?? null,
    note: find.note ?? null,
    tags: find.tags ?? [],
    favorite: find.favorite,
  };
}

/** Normalise un tag tapé (« Hard Techno » -> « hard-techno ») ; null s'il reste invalide. */
export function normalizeTag(raw: string): string | null {
  const tag = raw
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return tag && tag.length <= 32 && TAG_PATTERN.test(tag) ? tag : null;
}
