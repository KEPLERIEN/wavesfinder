// frontend/src/components/library/find-form-dialog.tsx — Fenêtre d'ajout à la main et de modification d'une trouvaille
"use client";
/*
 * Un seul formulaire pour les deux cas : sans `find` on crée (POST /api/finds), avec on modifie
 * (PATCH /api/finds/{id}). On valide avec les règles du contrat avant l'envoi (find-form.ts) ;
 * si le back refuse quand même (validation_error), ses messages vont sous les mêmes champs.
 * Radix démonte le contenu à la fermeture : à la réouverture, le formulaire repart à neuf.
 */
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { TagInput } from "@/components/library/tag-input";
import { PlatformIcon } from "@/components/ui/brand-icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { ApiError, createFind, updateFind, type Find, type TagCount } from "@/lib/api";
import { cn } from "@/lib/cn";
import {
  MAX_NOTE,
  emptyValues,
  toPayload,
  validateFind,
  valuesFromFind,
  type FieldErrors,
  type FieldName,
  type FindFormValues,
  type MethodChoice,
} from "@/lib/find-form";
import { detectPlatform, platformLabels } from "@/lib/links";
import { SPEED_MAX, SPEED_MIN, kindOf, speedBadgeLabel, speedColor } from "@/lib/speed";

type FindFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Trouvaille à modifier ; absente = ajout à la main. */
  find?: Find | null;
  tags: TagCount[];
  platforms?: readonly string[];
  onSaved: (find: Find, created: boolean) => void;
};

export function FindFormDialog({ open, onOpenChange, find, ...rest }: FindFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={find ? "Modifier la trouvaille" : "Ajouter un son à la main"}
        description={
          find ? undefined : "Pour un morceau que l'analyse n'a pas trouvé, ou que tu connais déjà."
        }
        className="max-w-xl"
      >
        <FindForm find={find ?? null} onDone={() => onOpenChange(false)} {...rest} />
      </DialogContent>
    </Dialog>
  );
}

type FindFormProps = Omit<FindFormDialogProps, "open" | "onOpenChange" | "find"> & {
  find: Find | null;
  onDone: () => void;
};

const fieldId = (name: FieldName) => `find-${name}`;
const errorId = (name: FieldName) => `find-${name}-error`;

/** Ordre des champs à l'écran : on place le focus sur la première erreur. */
const FIELD_ORDER: FieldName[] = [
  "title",
  "artist",
  "source_url",
  "edit_speed",
  "passage_start",
  "passage_end",
  "tags",
  "note",
];

const METHODS: { value: MethodChoice; label: string; hint: string }[] = [
  { value: "resample", label: "Nightcore", hint: "la voix monte ou descend avec la vitesse" },
  { value: "tempo", label: "Pitch conservé", hint: "la voix garde sa hauteur" },
  { value: "unknown", label: "Je ne sais pas", hint: "" },
];

function FindForm({ find, tags, platforms, onSaved, onDone }: FindFormProps) {
  const [values, setValues] = useState<FindFormValues>(() =>
    find ? valuesFromFind(find) : emptyValues,
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const set = <K extends FieldName>(name: K, value: FindFormValues[K]) => {
    setValues((current) => ({ ...current, [name]: value }));
    // L'erreur d'un champ disparaît dès qu'on le corrige
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const focusFirstError = (found: FieldErrors) => {
    const first = FIELD_ORDER.find((name) => found[name]);
    if (first) formRef.current?.querySelector<HTMLElement>(`#${fieldId(first)}`)?.focus();
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validateFind(values, platforms);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      focusFirstError(found);
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      const payload = toPayload(values);
      const saved = find ? await updateFind(find.id, payload) : await createFind(payload);
      onSaved(saved, !find);
      onDone();
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      const serverErrors: FieldErrors = {};
      for (const [name, message] of Object.entries(apiError?.fields ?? {})) {
        if (name in values) serverErrors[name as FieldName] = message;
      }
      setErrors(serverErrors);
      focusFirstError(serverErrors);
      setFormError(apiError?.message ?? "Quelque chose s'est mal passé. Réessaie.");
      setSubmitting(false);
    }
  };

  const platform = detectPlatform(values.source_url, platforms);
  const kind = kindOf(values.speedKnown ? values.edit_speed : null);

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="title" label="Titre" required error={errors.title}>
          <input
            {...inputProps("title", errors)}
            value={values.title}
            onChange={(e) => set("title", e.target.value)}
            maxLength={220}
            required
            placeholder="Poker Face"
            autoFocus
          />
        </Field>
        <Field name="artist" label="Artiste" required error={errors.artist}>
          <input
            {...inputProps("artist", errors)}
            value={values.artist}
            onChange={(e) => set("artist", e.target.value)}
            maxLength={220}
            required
            placeholder="Lady Gaga"
          />
        </Field>
      </div>

      <Field
        name="source_url"
        label="Lien de l'edit"
        hint="Facultatif · TikTok, YouTube…"
        error={errors.source_url}
      >
        <div className="relative">
          <input
            {...inputProps("source_url", errors)}
            type="url"
            inputMode="url"
            value={values.source_url}
            onChange={(e) => set("source_url", e.target.value)}
            placeholder="https://www.tiktok.com/@…/video/…"
            className={cn(inputClass(errors.source_url), platform && "pr-28")}
          />
          {platform && (
            <span className="pointer-events-none absolute top-1/2 right-3 inline-flex -translate-y-1/2 items-center gap-1.5 text-xs text-fg-muted">
              <PlatformIcon platform={platform} className="size-3.5" />
              {platformLabels[platform]}
            </span>
          )}
        </div>
      </Field>

      {/* Vitesse : un curseur coloré comme le badge, ou « inconnue » */}
      <fieldset className="space-y-3 rounded-control border border-border p-4">
        <legend className="px-1 text-sm font-medium">Vitesse de l&apos;edit</legend>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={!values.speedKnown}
            onChange={(e) => set("speedKnown", !e.target.checked)}
            className="size-4 accent-orange"
          />
          Vitesse inconnue
        </label>
        {values.speedKnown && (
          <>
            <div className="flex items-center gap-4">
              <input
                id={fieldId("edit_speed")}
                type="range"
                min={SPEED_MIN}
                max={SPEED_MAX}
                step={0.01}
                value={values.edit_speed}
                onChange={(e) => set("edit_speed", Number(e.target.value))}
                aria-valuetext={speedBadgeLabel(values.edit_speed)}
                className="h-2 flex-1 cursor-pointer"
                style={{ accentColor: speedColor(values.edit_speed) }}
              />
              <output
                htmlFor={fieldId("edit_speed")}
                className="w-14 text-right nums text-sm font-medium"
              >
                x{values.edit_speed.toFixed(2)}
              </output>
            </div>
            <p className="text-xs text-fg-muted" aria-live="polite">
              {speedBadgeLabel(values.edit_speed)}
              {kind === "original"
                ? ""
                : " · glisse sous x1.00 pour un slowed, au-dessus pour un sped-up"}
            </p>
            {kind !== "original" && (
              <div role="radiogroup" aria-label="Méthode" className="flex flex-wrap gap-2">
                {METHODS.map((m) => (
                  <label
                    key={m.value}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1.5 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-orange",
                      values.method === m.value
                        ? "border-fg bg-fg text-bg"
                        : "border-border text-fg-muted hover:text-fg",
                    )}
                    title={m.hint || undefined}
                  >
                    <input
                      type="radio"
                      name="method"
                      value={m.value}
                      checked={values.method === m.value}
                      onChange={() => set("method", m.value)}
                      className="sr-only"
                    />
                    {m.label === "Nightcore" && kind === "slowed" ? "Daycore" : m.label}
                  </label>
                ))}
              </div>
            )}
          </>
        )}
      </fieldset>

      <div className="grid grid-cols-2 gap-4">
        <Field
          name="passage_start"
          label="Passage : début"
          hint="m:ss"
          error={errors.passage_start}
        >
          <input
            {...inputProps("passage_start", errors)}
            value={values.passage_start}
            onChange={(e) => set("passage_start", e.target.value)}
            placeholder="1:12"
          />
        </Field>
        <Field name="passage_end" label="Passage : fin" hint="m:ss" error={errors.passage_end}>
          <input
            {...inputProps("passage_end", errors)}
            value={values.passage_end}
            onChange={(e) => set("passage_end", e.target.value)}
            placeholder="1:24"
          />
        </Field>
      </div>

      <Field name="tags" label="Tags" hint="8 au plus · Entrée pour valider" error={errors.tags}>
        <TagInput
          id={fieldId("tags")}
          value={values.tags}
          onChange={(next) => set("tags", next)}
          suggestions={tags}
          invalid={Boolean(errors.tags)}
          describedBy={errors.tags ? errorId("tags") : undefined}
        />
      </Field>

      <Field
        name="note"
        label="Note"
        hint={`${values.note.length} / ${MAX_NOTE}`}
        error={errors.note}
      >
        <textarea
          {...inputProps("note", errors)}
          value={values.note}
          onChange={(e) => set("note", e.target.value)}
          rows={3}
          placeholder="Le son de l'edit Jett, à 0:15…"
          className={cn(inputClass(errors.note), "h-auto resize-y py-2.5")}
        />
      </Field>

      <label className="flex items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={values.favorite}
          onChange={(e) => set("favorite", e.target.checked)}
          className="size-4 accent-orange"
        />
        Ajouter aux favoris
      </label>

      {formError && (
        <p role="alert" className="rounded-control bg-surface-2 px-4 py-3 text-sm">
          {formError}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-1">
        <DialogClose asChild>
          <Button variant="ghost">Annuler</Button>
        </DialogClose>
        <Button type="submit" variant="primary" disabled={submitting}>
          {submitting ? "Enregistrement…" : find ? "Enregistrer" : "Ajouter à ma bibliothèque"}
        </Button>
      </div>
    </form>
  );
}

function inputClass(error?: string) {
  return cn(
    "h-11 w-full rounded-control border bg-bg px-3.5 text-sm placeholder:text-fg-muted/70 focus:border-orange focus:outline-none",
    error ? "border-orange-deep" : "border-border",
  );
}

/** Attributs communs : id relié au <label>, état invalide et message d'erreur annoncés. */
function inputProps(name: FieldName, errors: FieldErrors) {
  return {
    id: fieldId(name),
    name,
    className: inputClass(errors[name]),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? errorId(name) : undefined,
  };
}

type FieldProps = {
  name: FieldName;
  label: string;
  hint?: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
};

function Field({ name, label, hint, required, error, children }: FieldProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={fieldId(name)} className="text-sm font-medium">
          {label}
          {required && (
            <span className="text-orange" aria-hidden="true">
              {" "}
              *
            </span>
          )}
        </label>
        {hint && <span className="text-xs text-fg-muted tabular-nums">{hint}</span>}
      </div>
      {children}
      {/* Orange clair : lisible sur le fond (AA) et dans la DA ; jamais de rouge criard */}
      {error && (
        <p id={errorId(name)} className="mt-1.5 text-xs text-orange-light">
          {error}
        </p>
      )}
    </div>
  );
}
