// frontend/src/components/library/delete-dialog.tsx — Confirmation avant de supprimer une trouvaille
"use client";
/*
 * Supprimer est définitif côté base : on demande confirmation, avec le titre en toutes lettres.
 * Le bouton de confirmation n'est pas orange (une seule action principale par écran, et
 * supprimer n'en est pas une) ; le focus arrive sur « Garder » pour qu'Entrée ne supprime rien.
 */
import { useState } from "react";
import { useFindActions } from "@/components/library/use-find-actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { ApiError, type Find } from "@/lib/api";

type DeleteDialogProps = {
  /** Gardée après la fermeture : le contenu reste affiché pendant l'animation de sortie. */
  find: Find | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Appelé une fois la suppression faite (la page détail revient alors à la liste). */
  onDeleted?: (find: Find) => void;
};

export function DeleteDialog({ find, open, onOpenChange, onDeleted }: DeleteDialogProps) {
  return (
    <Dialog open={open && find !== null} onOpenChange={onOpenChange}>
      {find && (
        <DialogContent
          title={`Supprimer « ${find.title} » de ta bibliothèque ?`}
          description="Tu pourras encore annuler pendant quelques secondes."
        >
          <Confirm find={find} onDone={() => onOpenChange(false)} onDeleted={onDeleted} />
        </DialogContent>
      )}
    </Dialog>
  );
}

function Confirm({
  find,
  onDone,
  onDeleted,
}: {
  find: Find;
  onDone: () => void;
  onDeleted?: (find: Find) => void;
}) {
  const { remove } = useFindActions();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setPending(true);
    setError(null);
    try {
      await remove(find);
      onDone();
      onDeleted?.(find);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "La suppression a échoué. Réessaie.");
      setPending(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="rounded-control bg-surface-2 px-4 py-3 text-sm">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <DialogClose asChild>
          <Button variant="ghost" autoFocus>
            Garder
          </Button>
        </DialogClose>
        <Button
          variant="secondary"
          onClick={confirm}
          disabled={pending}
          className="hover:border-orange-deep hover:text-orange-light"
        >
          {pending ? "Suppression…" : "Supprimer"}
        </Button>
      </div>
    </div>
  );
}
