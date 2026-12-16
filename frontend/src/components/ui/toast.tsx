// frontend/src/components/ui/toast.tsx — Notifications courtes (« Supprimée · Annuler ») : contexte, file et affichage
"use client";
/*
 * Un fournisseur unique (dans le layout) garde la liste des toasts ; n'importe quel composant
 * appelle useToast().show(...). Chaque toast disparaît seul après 5 s. La zone est annoncée
 * aux lecteurs d'écran (aria-live="polite") sans voler le focus.
 */
import { AnimatePresence, motion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type ToastAction = { label: string; onClick: () => void };
type ToastItem = { id: number; message: string; action?: ToastAction };
type ToastApi = { show: (message: string, action?: ToastAction) => void };

const ToastContext = createContext<ToastApi | null>(null);
const DURATION_MS = 5000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setItems((list) => list.filter((item) => item.id !== id));
  }, []);

  const show = useCallback(
    (message: string, action?: ToastAction) => {
      const id = nextId.current++;
      // Au plus 3 toasts à l'écran : le plus ancien laisse sa place
      setItems((list) => [...list.slice(-2), { id, message, action }]);
      window.setTimeout(() => dismiss(id), DURATION_MS);
    },
    [dismiss],
  );

  const api = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4 md:bottom-6"
      >
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex items-center gap-4 rounded-full border border-border bg-surface-2 py-2 pr-2 pl-5 text-sm shadow-xl shadow-black/50"
              role="status"
            >
              <span>{item.message}</span>
              {item.action && (
                <button
                  type="button"
                  onClick={() => {
                    item.action?.onClick();
                    dismiss(item.id);
                  }}
                  className="rounded-full px-3 py-1.5 font-medium text-orange transition-colors hover:bg-surface"
                >
                  {item.action.label}
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToast doit être utilisé sous <ToastProvider>.");
  return api;
}
