// frontend/src/components/library/filters-bar.tsx — Recherche (250 ms après la frappe), type, plateforme, tag et tri
"use client";

import { Search, X } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import { useRef, useState } from "react";
import type { Platform, TagCount } from "@/lib/api";
import { cn } from "@/lib/cn";
import { platformLabels } from "@/lib/links";
import type { Kind } from "@/lib/speed";
import { SORTS, type LibraryFilters } from "@/lib/use-library";

type Chip = { id: string; label: string; kind: Kind | null; favorite: boolean };

const CHIPS: Chip[] = [
  { id: "all", label: "Tous", kind: null, favorite: false },
  { id: "sped_up", label: "Sped-up", kind: "sped_up", favorite: false },
  { id: "slowed", label: "Slowed", kind: "slowed", favorite: false },
  { id: "original", label: "Original", kind: "original", favorite: false },
  { id: "favorite", label: "Favoris", kind: null, favorite: true },
];

const DEBOUNCE_MS = 250;

type FiltersBarProps = {
  filters: LibraryFilters;
  tags: TagCount[];
  platforms: Platform[];
  onChange: (patch: Partial<LibraryFilters>) => void;
  /** Change quand on efface tous les filtres : le champ de recherche repart alors de zéro. */
  resetKey: number;
};

export function FiltersBar({ filters, tags, platforms, onChange, resetKey }: FiltersBarProps) {
  const activeChip =
    CHIPS.find((chip) => chip.kind === filters.kind && chip.favorite === filters.favorite)?.id ??
    null;

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchField key={resetKey} initial={filters.q} onSearch={(q) => onChange({ q })} />
        <div className="flex flex-wrap gap-2">
          <FilterSelect
            label="Plateforme"
            value={filters.platform ?? ""}
            onChange={(value) => onChange({ platform: (value || null) as Platform | null })}
            options={[
              { value: "", label: "Toutes les sources" },
              ...platforms.map((p) => ({ value: p, label: platformLabels[p] })),
            ]}
          />
          <FilterSelect
            label="Tag"
            value={filters.tag ?? ""}
            onChange={(value) => onChange({ tag: value || null })}
            options={[
              { value: "", label: "Tous les tags" },
              // Un tag actif mais plus utilisé reste sélectionnable pour pouvoir le retirer
              ...(filters.tag && !tags.some((t) => t.name === filters.tag)
                ? [{ value: filters.tag, label: `#${filters.tag}` }]
                : []),
              ...tags.map((t) => ({ value: t.name, label: `#${t.name} (${t.count})` })),
            ]}
          />
          <FilterSelect
            label="Trier"
            value={filters.sort}
            onChange={(value) => onChange({ sort: value as LibraryFilters["sort"] })}
            options={SORTS}
          />
        </div>
      </div>

      {/* Pastille qui glisse d'un filtre à l'autre (layoutId), comme dans le menu */}
      <LayoutGroup id="library-chips">
        <div role="group" aria-label="Type de son" className="flex flex-wrap gap-1.5">
          {CHIPS.map((chip) => {
            const active = chip.id === activeChip;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ kind: chip.kind, favorite: chip.favorite })}
                className={cn(
                  "relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-200",
                  active ? "text-bg" : "bg-surface text-fg-muted hover:text-fg",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="chip-active"
                    className="absolute inset-0 rounded-full bg-fg"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
                <span className="relative">{chip.label}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}

/** Champ de recherche : on attend 250 ms sans frappe avant d'interroger l'API. */
function SearchField({ initial, onSearch }: { initial: string; onSearch: (q: string) => void }) {
  const [value, setValue] = useState(initial);
  const timer = useRef<number | undefined>(undefined);

  const update = (next: string, immediate = false) => {
    setValue(next);
    window.clearTimeout(timer.current);
    if (immediate) onSearch(next);
    else timer.current = window.setTimeout(() => onSearch(next), DEBOUNCE_MS);
  };

  return (
    <div className="relative flex-1">
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-fg-muted"
        aria-hidden="true"
      />
      <label htmlFor="library-search" className="sr-only">
        Rechercher un titre, un artiste ou une note
      </label>
      <input
        id="library-search"
        type="search"
        value={value}
        onChange={(event) => update(event.target.value)}
        placeholder="Titre, artiste, note…"
        autoComplete="off"
        className="h-11 w-full rounded-full border border-border bg-surface pr-10 pl-10 text-sm placeholder:text-fg-muted focus:border-orange focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => update("", true)}
          className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg"
          aria-label="Effacer la recherche"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

type FilterSelectProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
};

/** <select> natif : accessible au clavier et aux lecteurs d'écran sans rien réinventer. */
function FilterSelect({ label, value, onChange, options }: FilterSelectProps) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 cursor-pointer appearance-none rounded-full border border-border bg-surface pr-9 pl-4 text-sm text-fg hover:border-fg-muted/50 focus:border-orange focus:outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 12 12"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3.5 size-3 -translate-y-1/2 text-fg-muted"
      >
        <path
          d="M2.5 4.5 6 8l3.5-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </label>
  );
}
