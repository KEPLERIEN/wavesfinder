// frontend/src/components/ui/dialog.tsx — Fenêtre de dialogue accessible (Radix) aux couleurs du site
"use client";
/*
 * Radix Dialog fait le travail d'accessibilité : piège de focus, Échap pour fermer, retour du
 * focus sur le bouton d'ouverture, aria-modal, titre et description reliés. On n'ajoute que le
 * style et une animation d'entrée/sortie en CSS (data-state), que Radix attend avant de démonter.
 */
import { X } from "lucide-react";
import { Dialog as RadixDialog } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const Dialog = RadixDialog.Root;
export const DialogTrigger = RadixDialog.Trigger;
export const DialogClose = RadixDialog.Close;

type DialogContentProps = {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function DialogContent({ title, description, children, className }: DialogContentProps) {
  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in" />
      <RadixDialog.Content
        className={cn(
          // En colonne : l'en-tête reste visible, seul le corps défile quand le formulaire est long
          "fixed top-1/2 left-1/2 z-50 flex max-h-[90dvh] w-[calc(100vw-2rem)] max-w-lg -translate-1/2 flex-col rounded-card border border-border bg-surface shadow-2xl shadow-black/60 focus:outline-none data-[state=closed]:animate-dialog-out data-[state=open]:animate-dialog-in",
          className,
        )}
        // Sans description, on le dit à Radix (sinon il avertit en console)
        {...(description ? {} : { "aria-describedby": undefined })}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 px-6 pt-6 pb-5">
          <div>
            <RadixDialog.Title className="font-display text-xl font-bold">
              {title}
            </RadixDialog.Title>
            {description && (
              <RadixDialog.Description className="mt-1 text-sm text-fg-muted">
                {description}
              </RadixDialog.Description>
            )}
          </div>
          <RadixDialog.Close
            className="-mt-1 -mr-2 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
            aria-label="Fermer"
          >
            <X className="size-5" aria-hidden="true" />
          </RadixDialog.Close>
        </div>
        <div className="min-h-0 overflow-y-auto px-6 pb-6">{children}</div>
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}
