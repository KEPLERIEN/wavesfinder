// frontend/src/components/library/tag-input.tsx — Saisie des tags : puces, autocomplétion depuis /api/tags, 8 au plus
"use client";
/*
 * Entrée ou virgule valide le tag tapé, Retour arrière sur un champ vide retire le dernier.
 * Le texte est normalisé comme l'attend le back (« Hard Techno » devient « hard-techno ») :
 * l'utilisateur voit tout de suite la forme qui sera enregistrée. Les suggestions viennent des
 * tags déjà utilisés, pour éviter « phonk » et « phonque » dans la même bibliothèque.
 */
import { X } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import type { TagCount } from "@/lib/api";
import { cn } from "@/lib/cn";
import { MAX_TAGS, normalizeTag } from "@/lib/find-form";

type TagInputProps = {
  id: string;
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions: TagCount[];
  invalid?: boolean;
  describedBy?: string;
};

export function TagInput({
  id,
  value,
  onChange,
  suggestions,
  invalid,
  describedBy,
}: TagInputProps) {
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  const full = value.length >= MAX_TAGS;

  const add = (raw: string) => {
    const tag = normalizeTag(raw);
    if (!tag) {
      if (raw.trim()) setHint("Lettres, chiffres et tirets uniquement (32 caractères au plus).");
      return;
    }
    setHint(null);
    setDraft("");
    if (!value.includes(tag) && !full) onChange([...value, tag]);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      // Entrée ajouterait sinon le tag ET enverrait le formulaire
      event.preventDefault();
      add(draft);
    } else if (event.key === "Backspace" && draft === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const query = normalizeTag(draft) ?? "";
  const matches = suggestions
    .filter((s) => !value.includes(s.name) && (query === "" || s.name.startsWith(query)))
    .slice(0, 6);

  return (
    <div>
      <div
        className={cn(
          "flex min-h-11 flex-wrap items-center gap-1.5 rounded-control border bg-bg px-2 py-1.5 focus-within:border-orange",
          invalid ? "border-orange-deep" : "border-border",
        )}
      >
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-surface-2 py-0.5 pr-1 pl-2.5 text-sm"
          >
            #{tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((t) => t !== tag))}
              className="inline-flex size-6 items-center justify-center rounded-full text-fg-muted hover:bg-surface hover:text-fg"
              aria-label={`Retirer le tag ${tag}`}
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setHint(null);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => draft && add(draft)}
          disabled={full}
          placeholder={full ? `${MAX_TAGS} tags au maximum` : value.length ? "" : "phonk, slowed…"}
          autoComplete="off"
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className="h-8 min-w-24 flex-1 bg-transparent px-1 text-sm placeholder:text-fg-muted focus:outline-none disabled:cursor-not-allowed"
        />
      </div>
      {matches.length > 0 && !full && (
        // Suggestions en boutons : utilisables au clavier (Tab) et au doigt, sans liste déroulante
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Tags déjà utilisés">
          {matches.map((s) => (
            <button
              key={s.name}
              type="button"
              onClick={() => add(s.name)}
              className="rounded-full border border-border px-2.5 py-1 text-xs text-fg-muted transition-colors hover:border-fg-muted/60 hover:text-fg"
            >
              +{s.name}
            </button>
          ))}
        </div>
      )}
      {hint && <p className="mt-1.5 text-xs text-orange-light">{hint}</p>}
    </div>
  );
}
