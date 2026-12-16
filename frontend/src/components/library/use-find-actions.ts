// frontend/src/components/library/use-find-actions.ts — Actions partagées : favori optimiste, suppression avec « Annuler »
"use client";
/*
 * La liste et la page détail font les mêmes gestes ; on les écrit une seule fois ici.
 * - Favori : optimiste. Le cœur change tout de suite, la requête part ensuite ; si elle échoue,
 *   on remet l'ancien état et un toast le dit.
 * - Suppression : définitive côté back (DELETE). « Annuler » recrée la trouvaille : depuis son
 *   résultat d'analyse s'il existe encore (on retrouve la pochette), puis on réapplique ce que
 *   l'utilisateur avait modifié ; sinon à la main, avec les mêmes champs.
 * Chaque changement passe par emitFindChange : toutes les vues ouvertes se corrigent seules.
 */
import { useCallback } from "react";
import { useToast } from "@/components/ui/toast";
import { ApiError, createFind, deleteFind, saveResult, updateFind, type Find } from "@/lib/api";
import { payloadFromFind } from "@/lib/find-form";
import { emitFindChange } from "@/lib/library-store";

async function restore(find: Find): Promise<Find> {
  const payload = payloadFromFind(find);
  if (find.result_id) {
    try {
      const fromResult = await saveResult(find.result_id);
      return await updateFind(fromResult.id, payload);
    } catch (error) {
      // Résultat expiré : on retombe sur un ajout à la main (sans la pochette)
      if (!(error instanceof ApiError) || error.code !== "result_not_found") throw error;
    }
  }
  return createFind(payload);
}

export function useFindActions() {
  const toast = useToast();

  const toggleFavorite = useCallback(
    async (find: Find) => {
      const optimistic = { ...find, favorite: !find.favorite };
      emitFindChange({ type: "saved", find: optimistic });
      try {
        const saved = await updateFind(find.id, { favorite: optimistic.favorite });
        emitFindChange({ type: "saved", find: saved });
      } catch (error) {
        // insert : si le filtre « Favoris » l'avait retirée de la liste, elle y revient
        emitFindChange({ type: "saved", find, insert: true });
        toast.show(error instanceof ApiError ? error.message : "Le favori n'a pas été enregistré.");
      }
    },
    [toast],
  );

  /** Supprime puis propose « Annuler » pendant 5 s. Lève une ApiError si le DELETE échoue. */
  const remove = useCallback(
    async (find: Find) => {
      await deleteFind(find.id);
      emitFindChange({ type: "deleted", id: find.id });
      toast.show(`« ${find.title} » supprimée`, {
        label: "Annuler",
        onClick: () => {
          restore(find)
            .then((restored) => {
              emitFindChange({ type: "saved", find: restored, insert: true });
              toast.show("Trouvaille restaurée");
            })
            .catch((error: unknown) =>
              toast.show(error instanceof ApiError ? error.message : "La restauration a échoué."),
            );
        },
      });
    },
    [toast],
  );

  return { toggleFavorite, remove };
}
