import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLanguage } from "../context/LanguageContext";
import { haptic } from "../lib/native";

interface ExitConfirmModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirmExit: () => void;
}

export const ExitConfirmModal: React.FC<ExitConfirmModalProps> = ({
  isOpen,
  onCancel,
  onConfirmExit,
}) => {
  const { language } = useLanguage();
  const es = language === "es";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm flex items-center justify-center p-5"
          onClick={onCancel}
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-confirm-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm card p-6 border border-white/10 shadow-2xl flex flex-col gap-5"
          >
            <div className="flex flex-col items-center text-center gap-2.5">
              <div className="w-12 h-12 rounded-2xl bg-volt/15 border border-volt/30 flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px] text-volt">
                  logout
                </span>
              </div>
              <h3
                id="exit-confirm-title"
                className="text-display text-xl text-white tracking-tight"
              >
                {es ? "¿Salir de Evolvy?" : "Exit Evolvy?"}
              </h3>
              <p className="text-sm text-text-muted leading-relaxed">
                {es
                  ? "¿Seguro que quieres cerrar la aplicación? Tu progreso y rutinas están guardados."
                  : "Are you sure you want to exit the app? Your workouts and progress are safely saved."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  haptic.light();
                  onCancel();
                }}
                className="btn-ghost h-12 text-sm px-4"
              >
                {es ? "Cancelar" : "Stay"}
              </button>
              <button
                type="button"
                onClick={() => {
                  haptic.medium();
                  onConfirmExit();
                }}
                className="btn-volt h-12 text-sm px-4"
              >
                {es ? "Salir" : "Exit App"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
