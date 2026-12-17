import React, { useEffect } from "react";
import { motion } from "motion/react";
import { Dumbbell } from "lucide-react";

interface SplashIntroProps {
  onFinish: () => void;
}

export const SplashIntro: React.FC<SplashIntroProps> = ({ onFinish }) => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onFinish();
    }, 1550);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[999] bg-base flex flex-col items-center justify-center overflow-hidden select-none"
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      {/* Resplandor ambiental Volt Lime */}
      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: [0, 0.55, 0.25], scale: [0.6, 1.15, 1.35] }}
        transition={{ duration: 1.4, ease: "easeOut" }}
        className="absolute w-72 h-72 rounded-full bg-volt/20 blur-[90px] pointer-events-none"
      />

      {/* Emblema central con mancuerna */}
      <motion.div
        initial={{ opacity: 0, scale: 0.72, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex flex-col items-center gap-5"
      >
        <div className="relative w-20 h-20 rounded-[26px] bg-card border border-volt/35 shadow-[0_0_45px_rgba(215,255,0,0.28)] flex items-center justify-center">
          <motion.div
            animate={{ rotate: [-12, 0] }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <Dumbbell className="w-10 h-10 text-volt stroke-[2.4]" />
          </motion.div>
        </div>

        <div className="flex flex-col items-center text-center">
          <motion.h1
            initial={{ opacity: 0, letterSpacing: "0.35em" }}
            animate={{ opacity: 1, letterSpacing: "0.18em" }}
            transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
            className="font-display text-3xl font-black text-text"
          >
            EVOLV<span className="text-volt">Y</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 0.85, y: 0 }}
            transition={{ duration: 0.45, delay: 0.35 }}
            className="text-[10px] font-mono font-bold tracking-[0.28em] text-volt uppercase mt-1.5"
          >
            TRAIN • EVOLVE • REPEAT
          </motion.p>
        </div>

        {/* Barra de carga sutil estilo Ladder */}
        <div className="w-28 h-[2px] rounded-full bg-white/10 overflow-hidden mt-2">
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: "0%" }}
            transition={{ duration: 1.15, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full bg-gradient-to-r from-transparent via-volt to-volt"
          />
        </div>
      </motion.div>
    </motion.div>
  );
};
