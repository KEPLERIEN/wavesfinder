// frontend/src/lib/api.ts — Client de l'API WavesFinder : le SEUL fichier du front qui connaît les routes
/*
 * Les types viennent de api-schema.d.ts, généré depuis backend/openapi.json (`pnpm gen:api`) :
 * si Enzo change un champ, le front ne compile plus, au lieu de casser en silence.
 * Toutes les erreurs de l'API ont la même forme {error: {code, message}} ; elles deviennent ici
 * une ApiError dont le message est réécrit dans le ton du site.
 */
import createClient from "openapi-fetch";
import type { components, paths } from "@/lib/api-schema";

type Schemas = components["schemas"];
export type Find = Schemas["FindOut"];
export type FindList = Schemas["FindListResponse"];
export type FindCreate = Schemas["FindCreate"];
export type FindUpdate = Schemas["FindUpdate"];
export type TagCount = Schemas["TagCount"];
export type Health = Schemas["HealthResponse"];
export type Stats = Schemas["StatsOut"];
export type RecentResult = Schemas["RecentResultOut"];
export type AnalysisResult = Schemas["AnalysisResultOut"];
export type AnalysisAccepted = Schemas["AnalysisAccepted"];
export type AnalysisSnapshot = Schemas["AnalysisSnapshot"];
export type AnalysisEvent = AnalysisSnapshot["events"][number];
export type Platform = Find["platform"];
export type FindQuery = NonNullable<paths["/api/finds"]["get"]["parameters"]["query"]>;
export type FindSort = NonNullable<FindQuery["sort"]>;

/**
 * Adresse de l'API. Dans le navigateur : NEXT_PUBLIC_API_URL (figée au build), vide = même
 * origine (/api derrière un reverse proxy). Sur le serveur Next : API_URL, lue à l'exécution,
 * car dans Docker l'API se joint par le nom du service (http://api:8000), pas par localhost.
 */
export function apiBaseUrl(): string {
  if (typeof window === "undefined") {
    return process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  }
  return process.env.NEXT_PUBLIC_API_URL ?? "";
}

const client = createClient<paths>({ baseUrl: apiBaseUrl() });

// --- Erreurs ---

/** Messages affichés, par code stable du contrat (le message brut du back sert de repli). */
const MESSAGES: Record<string, string> = {
  invalid_link: "Ce lien n'a pas l'air valide. Colle l'adresse complète de la vidéo.",
  unsupported_platform: "Cette plateforme n'est pas prise en charge. Essaie avec un lien TikTok.",
  not_a_video: "Ce lien ne mène pas à une vidéo (profil, playlist ?). Colle le lien de la vidéo.",
  too_long: "Cette vidéo est trop longue pour être analysée.",
  too_large: "Ce fichier est trop lourd.",
  download_failed:
    "On n'a pas réussi à récupérer cette vidéo. Tu peux déposer le fichier à la place.",
  login_required: "Cette vidéo demande d'être connecté. Dépose plutôt le fichier.",
  audio_unreadable: "On n'arrive pas à lire le son de ce fichier.",
  recognizer_unavailable:
    "La reconnaissance ne répond pas pour l'instant, réessaie dans quelques minutes.",
  find_not_found: "Cette trouvaille n'existe pas (ou plus).",
  result_not_found: "Ce résultat est introuvable ou a expiré.",
  analysis_not_found: "Cette analyse est introuvable ou terminée depuis longtemps.",
  already_saved: "Ce son est déjà dans ta bibliothèque.",
  validation_error: "Certains champs sont à corriger.",
  network: "L'API ne répond pas. Vérifie qu'elle est bien lancée.",
  internal: "Quelque chose s'est mal passé de notre côté. Réessaie.",
};

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  /** validation_error : message par champ, à afficher sous le bon champ du formulaire. */
  readonly fields: Record<string, string>;
  /** already_saved : id de la trouvaille déjà existante. */
  readonly existingId: number | null;
  /** rate_limited : secondes à attendre (en-tête Retry-After). */
  readonly retryAfter: number | null;

  constructor(
    code: string,
    message: string,
    status: number,
    extra: {
      fields?: Record<string, string>;
      existingId?: number | null;
      retryAfter?: number | null;
    } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.fields = extra.fields ?? {};
    this.existingId = extra.existingId ?? null;
    this.retryAfter = extra.retryAfter ?? null;
  }
}

function friendlyMessage(code: string, fallback: string, retryAfter: number | null): string {
  if (code === "rate_limited") {
    const minutes = retryAfter ? Math.max(1, Math.ceil(retryAfter / 60)) : null;
    return minutes
      ? `Tu as lancé beaucoup d'analyses, réessaie dans ${minutes} min.`
      : "Tu as lancé beaucoup d'analyses, réessaie dans quelques minutes.";
  }
  return MESSAGES[code] ?? fallback ?? MESSAGES.internal;
}

/** Transforme une réponse d'erreur (ou une panne réseau) en ApiError. */
export function toApiError(body: unknown, response?: Response): ApiError {
  if (!response) return new ApiError("network", MESSAGES.network, 0);
  const retryHeader = response.headers.get("Retry-After");
  const retryAfter = retryHeader ? Number.parseInt(retryHeader, 10) || null : null;
  const detail =
    body && typeof body === "object" && "error" in body
      ? (body as { error: Partial<Schemas["ErrorDetail"]> }).error
      : null;
  const code = detail?.code ?? (response.status >= 500 ? "internal" : "validation_error");
  return new ApiError(
    code,
    friendlyMessage(code, detail?.message ?? "", retryAfter),
    response.status,
    {
      fields: detail?.fields ?? undefined,
      existingId: detail?.id ?? null,
      retryAfter,
    },
  );
}

/** Déballe un résultat openapi-fetch : la donnée, ou une ApiError levée. */
async function unwrap<T>(
  call: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  let result: { data?: T; error?: unknown; response: Response };
  try {
    result = await call;
  } catch {
    // fetch lève (TypeError) quand l'API est éteinte ou injoignable : pas de réponse du tout
    throw toApiError(null);
  }
  if (!result.response.ok) throw toApiError(result.error, result.response);
  return result.data as T;
}

// --- Santé et capacités ---

export const getHealth = () => unwrap(client.GET("/api/health"));

// --- Bibliothèque (CRUD) ---

export const listFinds = (query: FindQuery = {}, signal?: AbortSignal) =>
  unwrap(client.GET("/api/finds", { params: { query }, signal }));

export const getFind = (id: number) =>
  unwrap(client.GET("/api/finds/{id}", { params: { path: { id } } }));

export const createFind = (body: FindCreate) => unwrap(client.POST("/api/finds", { body }));

/** Enregistre un résultat d'analyse ; 409 already_saved porte l'id existant (ApiError.existingId). */
export const saveResult = (resultId: string) =>
  unwrap(client.POST("/api/finds", { body: { result_id: resultId } }));

export const updateFind = (id: number, body: FindUpdate) =>
  unwrap(client.PATCH("/api/finds/{id}", { params: { path: { id } }, body }));

export const deleteFind = (id: number) =>
  unwrap(client.DELETE("/api/finds/{id}", { params: { path: { id } } }));

export const listTags = () => unwrap(client.GET("/api/tags"));

// --- Analyses, résultats, statistiques ---

export const startAnalysis = (url: string, pass: 0 | 1 = 0) =>
  unwrap(client.POST("/api/analyses", { body: { url, pass } }));

/** Dépôt de fichier : FormData envoyé tel quel (le navigateur pose lui-même le multipart). */
export async function uploadAnalysis(file: File): Promise<AnalysisAccepted> {
  const form = new FormData();
  form.append("file", file);
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}/api/analyses/upload`, { method: "POST", body: form });
  } catch {
    throw toApiError(null);
  }
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) throw toApiError(body, response);
  return body as AnalysisAccepted;
}

export const getAnalysis = (id: string) =>
  unwrap(client.GET("/api/analyses/{id}", { params: { path: { id } } }));

/** Adresse du flux SSE d'une analyse (pour EventSource, qui ne passe pas par fetch). */
export const analysisEventsUrl = (id: string) =>
  `${apiBaseUrl()}/api/analyses/${encodeURIComponent(id)}/events`;

export const getResult = (id: string) =>
  unwrap(client.GET("/api/results/{id}", { params: { path: { id } } }));

export const getRecent = (limit = 6) =>
  unwrap(client.GET("/api/recent", { params: { query: { limit } } }));

export const getStats = () => unwrap(client.GET("/api/stats"));
