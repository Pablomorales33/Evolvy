import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLanguage } from "../context/LanguageContext";
import { haptic } from "../lib/native";

export type WalkthroughTargetScreen = "home" | "teams" | "chat" | "profile" | "recovery";

interface WalkthroughStep {
  id: string;
  screen: WalkthroughTargetScreen;
  icon: string;
  eyebrowEs: string;
  eyebrowEn: string;
  titleEs: string;
  titleEn: string;
  bodyEs: string;
  bodyEn: string;
  tipEs: string;
  tipEn: string;
  navHintEs: string;
  navHintEn: string;
}

const STEPS: WalkthroughStep[] = [
  {
    id: "home",
    screen: "home",
    icon: "fitness_center",
    eyebrowEs: "PASO 1 DE 5 • TU SEMANA",
    eyebrowEn: "STEP 1 OF 5 • YOUR WEEK",
    titleEs: "Tu Plan Semanal de Entreno",
    titleEn: "Your Weekly Training Plan",
    bodyEs:
      "Arriba verás tu racha semanal y aquí tus sesiones del día. Desliza las tarjetas para explorar tu semana y toca la de hoy para iniciar.",
    bodyEn:
      "Track your weekly streak at the top and swipe through your scheduled workouts below. Tap today's card anytime to begin training.",
    tipEs: "Tip: Las tarjetas con borde Volt marcan tu sesión prioritaria de hoy.",
    tipEn: "Tip: Cards with a Volt border highlight today's priority session.",
    navHintEs: "Pestaña: Workouts",
    navHintEn: "Tab: Workouts",
  },
  {
    id: "logging",
    screen: "home",
    icon: "monitoring",
    eyebrowEs: "PASO 2 DE 5 • SOBRECARGA PROGRESIVA",
    eyebrowEn: "STEP 2 OF 5 • PROGRESSIVE OVERLOAD",
    titleEs: "Registra Series, Peso y RPE",
    titleEn: "Log Sets, Weight & RPE",
    bodyEs:
      "Al abrir un entreno podrás registrar peso, repeticiones y tu esfuerzo percibido (RPE) en cada serie, con temporizador de descanso automático.",
    bodyEn:
      "Inside each workout, log your weight, reps, and RPE effort on every set with an automatic rest timer built to drive progressive overload.",
    tipEs: "Tip: RPE 8 significa que te quedaron ~2 repeticiones en recámara.",
    tipEn: "Tip: RPE 8 means you had ~2 reps left in the tank.",
    navHintEs: "Dentro del entreno activo",
    navHintEn: "Inside active workout",
  },
  {
    id: "teams",
    screen: "teams",
    icon: "view_list",
    eyebrowEs: "PASO 3 DE 5 • RUTINAS",
    eyebrowEn: "STEP 3 OF 5 • ROUTINES",
    titleEs: "Programas y Rutinas Propias",
    titleEn: "Programs & Custom Routines",
    bodyEs:
      "Elige splits probados (Push/Pull/Legs, Upper/Lower, Fuerza) o crea tus propias rutinas personalizadas y cárgalas en un solo toque.",
    bodyEn:
      "Pick proven splits (Push/Pull/Legs, Upper/Lower, Strength) or build your own custom routines and launch them in one tap.",
    tipEs: "Tip: Puedes cambiar de programa cuando cambie tu objetivo.",
    tipEn: "Tip: Switch programs anytime as your goals evolve.",
    navHintEs: "Pestaña: Teams / Rutinas",
    navHintEn: "Tab: Teams / Routines",
  },
  {
    id: "coach",
    screen: "chat",
    icon: "auto_awesome",
    eyebrowEs: "PASO 4 DE 5 • COACH IA & COMUNIDAD",
    eyebrowEn: "STEP 4 OF 5 • AI COACH & COMMUNITY",
    titleEs: "Coach IA y Recuperación",
    titleEn: "AI Coach & Muscle Recovery",
    bodyEs:
      "Pregunta a tu Coach IA sobre técnica, progresiones o volumen, comparte avances con tu equipo y consulta qué músculos están listos para entrenar.",
    bodyEn:
      "Ask your AI Coach about form, progression, or volume, share milestones with your team, and check which muscles are primed to train.",
    tipEs: "Tip: Usa el chat del coach para ajustar cargas si sientes fatiga.",
    tipEn: "Tip: Message your coach to adjust loads whenever fatigue builds up.",
    navHintEs: "Pestaña: Chat / Coach",
    navHintEn: "Tab: Chat / Coach",
  },
  {
    id: "profile",
    screen: "profile",
    icon: "tune",
    eyebrowEs: "PASO 5 DE 5 • A TU MEDIDA",
    eyebrowEn: "STEP 5 OF 5 • PERSONALIZE",
    titleEs: "Récords (PR), Tema y Ajustes",
    titleEn: "PRs, Theme Mode & Settings",
    bodyEs:
      "Guarda tus Récords Personales (1RM), cambia entre KG/LBS, elige Modo Oscuro, Claro o Sistema, y vuelve a abrir esta guía cuando necesites.",
    bodyEn:
      "Track Personal Records (1RM), switch between KG/LBS, pick Dark, Light, or System theme, and replay this walkthrough anytime.",
    tipEs: "¡Listo! Ya dominas Evolvy. A romper tus marcas.",
    tipEn: "All set! You're ready to crush your training with Evolvy.",
    navHintEs: "Pestaña: Perfil",
    navHintEn: "Tab: Profile",
  },
];

interface AppWalkthroughProps {
  isOpen: boolean;
  onNavigateScreen: (screen: WalkthroughTargetScreen) => void;
  onComplete: () => void;
}

export const AppWalkthrough: React.FC<AppWalkthroughProps> = ({
  isOpen,
  onNavigateScreen,
  onComplete,
}) => {
  const { language } = useLanguage();
  const es = language === "es";
  const [stepIndex, setStepIndex] = useState(0);

  const step = STEPS[stepIndex] || STEPS[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;

  // Reinicia al paso 0 cada vez que se abre el walkthrough
  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
    }
  }, [isOpen]);

  // Navega dinámicamente a la pestaña de cada paso
  useEffect(() => {
    if (isOpen && step) {
      onNavigateScreen(step.screen);
    }
  }, [isOpen, stepIndex]);

  const handleNext = () => {
    haptic.selection();
    if (isLast) {
      haptic.success();
      onComplete();
    } else {
      setStepIndex((i) => Math.min(STEPS.length - 1, i + 1));
    }
  };

  const handlePrev = () => {
    haptic.light();
    setStepIndex((i) => Math.max(0, i - 1));
  };

  const handleSkip = () => {
    haptic.light();
    onComplete();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-[2px] flex flex-col justify-end p-4 pb-[calc(env(safe-area-inset-bottom)+5.25rem)]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="walkthrough-title"
        >
          <motion.div
            key={step.id}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
            className="w-full max-w-md mx-auto card p-5 border border-volt/40 shadow-[0_20px_50px_rgba(0,0,0,0.55)] flex flex-col gap-4"
          >
            {/* Header + Skip */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-eyebrow text-volt text-[11px]">
                {es ? step.eyebrowEs : step.eyebrowEn}
              </span>
              <button
                type="button"
                onClick={handleSkip}
                className="px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 text-text-muted text-xs font-bold transition-colors active:scale-95"
              >
                {es ? "Saltar" : "Skip"}
              </button>
            </div>

            {/* Barra de progreso */}
            <div className="flex gap-1.5" aria-hidden="true">
              {STEPS.map((s, idx) => (
                <div
                  key={s.id}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                    idx <= stepIndex ? "bg-volt" : "bg-white/10"
                  }`}
                />
              ))}
            </div>

            {/* Icono + Contenido */}
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-volt text-black flex items-center justify-center shrink-0 shadow-[0_6px_18px_-4px_rgba(215,255,0,0.5)]">
                <span className="material-symbols-outlined text-[24px] font-bold">
                  {step.icon}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <h3
                  id="walkthrough-title"
                  className="text-display text-lg text-white leading-tight"
                >
                  {es ? step.titleEs : step.titleEn}
                </h3>
                <p className="text-sm text-text-muted leading-relaxed mt-1.5">
                  {es ? step.bodyEs : step.bodyEn}
                </p>
              </div>
            </div>

            {/* Tooltip / Contextual tip */}
            <div className="px-3.5 py-2.5 rounded-xl bg-base border border-white/10 flex items-center justify-between gap-2">
              <p className="text-xs text-white/90 font-medium leading-snug">
                {es ? step.tipEs : step.tipEn}
              </p>
              <span className="shrink-0 px-2 py-0.5 rounded-full bg-volt/15 text-volt text-[10px] font-bold uppercase tracking-wide">
                {es ? step.navHintEs : step.navHintEn}
              </span>
            </div>

            {/* Botones de navegación */}
            <div className="flex items-center justify-between gap-3 pt-1">
              {!isFirst ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="btn-ghost h-11 px-4 text-xs"
                >
                  {es ? "Anterior" : "Back"}
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={handleNext}
                className="btn-volt h-11 px-6 text-xs flex-1 max-w-[200px]"
              >
                {isLast
                  ? es
                    ? "¡Empezar!"
                    : "Get Started"
                  : es
                  ? "Siguiente →"
                  : "Next →"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
