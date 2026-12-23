import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { useLanguage } from "../context/LanguageContext";
import { haptic } from "../lib/native";
import {
  APP_STORE_URL,
  getDefaultPricing,
  getLocalizedPricing,
  GOOGLE_PLAY_URL,
  isNative,
  LocalizedPricing,
  platform,
} from "../lib/billing";

interface ProModalProps {
  isOpen: boolean;
  onClose: () => void;
  isPro: boolean;
  onUpgrade: (planType: "annual" | "monthly") => void;
  onOpenLegal?: (doc: "privacy" | "terms") => void;
  onRestorePurchases?: () => void;
}

export const ProModal: React.FC<ProModalProps> = ({
  isOpen,
  onClose,
  isPro,
  onUpgrade,
  onOpenLegal,
  onRestorePurchases,
}) => {
  const { language } = useLanguage();
  const es = language === "es";
  const storeName = platform === "ios" ? "App Store" : "Google Play";

  const [selectedPlan, setSelectedPlan] = useState<"annual" | "monthly">("annual");
  const [pricing, setPricing] = useState<LocalizedPricing>(() => getDefaultPricing(es));

  useEffect(() => {
    setPricing(getDefaultPricing(es));
    if (!isOpen) return;

    let active = true;
    getLocalizedPricing(es).then((live) => {
      if (active) setPricing(live);
    });
    return () => {
      active = false;
    };
  }, [es, isOpen]);

  if (!isOpen) return null;

  const handleUpgradeClick = () => {
    haptic.success();
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#d7ff00", "#d7ff00", "#ffffff", "#ffd1c4"],
    });
    onUpgrade(selectedPlan);
  };

  const benefits = es
    ? [
        "Coach IA 24/7 con sobrecarga progresiva automática",
        "Mapa anatómico de recuperación y fatiga muscular",
        "Rutinas y ejercicios personalizados ilimitados",
        "Historial completo de 1RM, volumen y récords (PRs)",
        "Equipos, retos y racha semanal sin límites",
      ]
    : [
        "24/7 AI Coach with automatic progressive overload",
        "Anatomical muscle recovery & fatigue readiness map",
        "Unlimited custom routines & exercises",
        "Full 1RM, volume & Personal Record (PR) analytics",
        "Unlimited teams, duo challenges & weekly streaks",
      ];

  return (
    <div className="keep-dark fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-[#111214] border border-[#d7ff00]/35 rounded-3xl max-w-md w-full max-h-[94vh] flex flex-col relative shadow-[0_0_50px_rgba(215,255,0,0.18)] overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -right-20 -top-20 w-48 h-48 bg-[#d7ff00]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-48 h-48 bg-[#d7ff00]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={es ? "Cerrar" : "Close"}
          className="absolute top-3.5 right-3.5 text-[#a1a1a6] hover:text-white p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors z-20"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {/* Scrollable top content (benefits + plan selector + conditional trial timeline) */}
        <div className="overflow-y-auto px-5 pt-5 pb-3 space-y-4 relative z-10">
          {/* Header — Ladder/Hevy punchy hierarchy */}
          <div className="pr-8 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#d7ff00]/15 border border-[#d7ff00]/30 text-[#d7ff00] text-[10px] font-black uppercase tracking-widest">
              <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                bolt
              </span>
              EVOLVY PRO
            </div>
            <h3 className="text-[22px] sm:text-[25px] leading-tight font-black text-white font-['Montserrat'] tracking-tight">
              {es ? "Entrena con resultados, sin improvisar." : "Get results, without guessing workouts."}
            </h3>
            <div className="flex items-center gap-1.5 text-[11px] text-[#a1a1a6]">
              <span className="text-[#d7ff00] tracking-tighter">★★★★★</span>
              <span>
                {es
                  ? "Diseñado para fuerza, hipertrofia y progreso real"
                  : "Built for strength, hypertrophy & real progressive overload"}
              </span>
            </div>
          </div>

          {/* 5 single-line scannable checkmarks (Ladder + Hevy pattern) */}
          <ul className="space-y-2">
            {benefits.map((item, idx) => (
              <li key={idx} className="flex items-center gap-2.5 text-xs sm:text-[13px] text-[#e5e7eb] font-medium">
                <span className="w-5 h-5 rounded-full bg-[#d7ff00]/15 text-[#d7ff00] flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[14px] font-bold">check</span>
                </span>
                <span className="leading-snug">{item}</span>
              </li>
            ))}
          </ul>

          {/* Plan Selector — Monthly equivalent hero price on Annual (Centr / Runna pattern) */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {/* Card 1: Annual Plan (Hero / Best Value) */}
            <button
              type="button"
              onClick={() => {
                haptic.selection();
                setSelectedPlan("annual");
              }}
              className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between relative transition-all cursor-pointer ${
                selectedPlan === "annual"
                  ? "bg-[#d7ff00]/12 border-[#d7ff00] shadow-[0_0_24px_rgba(215,255,0,0.22)] ring-1 ring-[#d7ff00]"
                  : "bg-[#18181a] border-white/10 hover:border-white/25"
              }`}
            >
              <span className="absolute -top-2.5 left-3 px-2 py-0.5 rounded-full bg-[#d7ff00] text-black text-[9px] font-black uppercase tracking-wider shadow">
                {es ? "AHORRA 52%" : "SAVE 52%"}
              </span>

              <div className="pt-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-bold uppercase text-[#cbd5e1]">
                    {es ? "Anual" : "Annual"}
                  </span>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      selectedPlan === "annual" ? "border-[#d7ff00] bg-[#d7ff00]" : "border-white/30"
                    }`}
                  >
                    {selectedPlan === "annual" && <div className="w-1.5 h-1.5 rounded-full bg-black" />}
                  </div>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl sm:text-2xl font-black text-white font-['Montserrat']">
                    {pricing.annualPerMonth}
                  </span>
                  <span className="text-[11px] text-[#a1a1a6]">/ {es ? "mes" : "mo"}</span>
                </div>
                <p className="text-[10px] text-[#a1a1a6] mt-0.5">
                  {pricing.annualTotal} / {es ? "año" : "yr"}
                </p>
              </div>

              <div className="mt-2.5 pt-2 border-t border-white/10 text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">check_circle</span>
                <span>{es ? "7 días gratis" : "7 days free"}</span>
              </div>
            </button>

            {/* Card 2: Monthly Plan (Flexible) */}
            <button
              type="button"
              onClick={() => {
                haptic.selection();
                setSelectedPlan("monthly");
              }}
              className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between relative transition-all cursor-pointer ${
                selectedPlan === "monthly"
                  ? "bg-[#d7ff00]/12 border-[#d7ff00] shadow-[0_0_24px_rgba(215,255,0,0.22)] ring-1 ring-[#d7ff00]"
                  : "bg-[#18181a] border-white/10 hover:border-white/25"
              }`}
            >
              <div className="pt-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-bold uppercase text-[#cbd5e1]">
                    {es ? "Mensual" : "Monthly"}
                  </span>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      selectedPlan === "monthly" ? "border-[#d7ff00] bg-[#d7ff00]" : "border-white/30"
                    }`}
                  >
                    {selectedPlan === "monthly" && <div className="w-1.5 h-1.5 rounded-full bg-black" />}
                  </div>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl sm:text-2xl font-black text-white font-['Montserrat']">
                    {pricing.monthlyTotal}
                  </span>
                  <span className="text-[11px] text-[#a1a1a6]">/ {es ? "mes" : "mo"}</span>
                </div>
                <p className="text-[10px] text-[#a1a1a6] mt-0.5">
                  {es ? "Facturado cada mes" : "Billed monthly"}
                </p>
              </div>

              <div className="mt-2.5 pt-2 border-t border-white/10 text-[10px] text-[#a1a1a6] font-medium flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">autorenew</span>
                <span>{es ? "Sin permanencia" : "Cancel anytime"}</span>
              </div>
            </button>
          </div>

          {/* Conditional Trial Timeline — ONLY shown for Annual plan (fixes P0 contradiction) */}
          {selectedPlan === "annual" ? (
            <div className="bg-[#161a1f] border border-white/10 rounded-2xl p-3 space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#d7ff00] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px]">timeline</span>
                {es ? "Cómo funciona tu prueba de 7 días" : "How your 7-day free trial works"}
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="flex flex-col items-center p-1.5 rounded-xl bg-white/[0.03]">
                  <span className="text-[9px] font-mono text-[#8e8e93] uppercase font-bold">{es ? "Hoy" : "Today"}</span>
                  <span className="text-xs font-black text-emerald-400 mt-0.5">{pricing.zeroToday}</span>
                  <span className="text-[9px] text-[#a1a1a6] leading-tight">{es ? "Acceso total" : "Full access"}</span>
                </div>
                <div className="flex flex-col items-center p-1.5 rounded-xl bg-white/[0.03]">
                  <span className="text-[9px] font-mono text-[#8e8e93] uppercase font-bold">{es ? "Día 5" : "Day 5"}</span>
                  <span className="text-xs font-bold text-[#d7ff00] mt-0.5">{es ? "Aviso" : "Reminder"}</span>
                  <span className="text-[9px] text-[#a1a1a6] leading-tight">{es ? "Te avisamos" : "Trial alert"}</span>
                </div>
                <div className="flex flex-col items-center p-1.5 rounded-xl bg-white/[0.03]">
                  <span className="text-[9px] font-mono text-[#8e8e93] uppercase font-bold">{es ? "Día 7" : "Day 7"}</span>
                  <span className="text-xs font-bold text-white mt-0.5">{pricing.annualTotal}</span>
                  <span className="text-[9px] text-[#a1a1a6] leading-tight">{es ? "1.er cobro" : "First charge"}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#161a1f] border border-white/10 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 text-[11px] text-[#cbd5e1]">
              <span className="material-symbols-outlined text-[16px] text-[#d7ff00] shrink-0">verified_user</span>
              <span>
                {es
                  ? `Acceso inmediato por ${pricing.monthlyTotal}/mes. Sin permanencia: cancela en 1 toque en ${storeName}.`
                  : `Instant access at ${pricing.monthlyTotal}/mo. No commitment — cancel in 1 tap on ${storeName}.`}
              </span>
            </div>
          )}
        </div>

        {/* Sticky Footer CTA — always visible in thumb zone */}
        <div className="px-5 pt-3 pb-4 bg-[#111214] border-t border-white/10 flex flex-col gap-2 relative z-10 shrink-0">
          <button
            id="upgrade-pro-confirm-btn"
            type="button"
            onClick={handleUpgradeClick}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#c6eb00] to-[#d7ff00] text-[#0a0a0a] font-['Montserrat'] font-black text-sm sm:text-base tracking-wider uppercase hover:brightness-110 active:scale-[0.99] transition-all shadow-[0_0_25px_rgba(215,255,0,0.3)] flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[19px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              bolt
            </span>
            {isPro
              ? es
                ? "Modificar Membresía"
                : "Modify Membership"
              : selectedPlan === "annual"
              ? es
                ? "PROBAR 7 DÍAS GRATIS"
                : "START 7-DAY FREE TRIAL"
              : es
              ? `SUSCRIBIRME POR ${pricing.monthlyTotal} / MES`
              : `SUBSCRIBE FOR ${pricing.monthlyTotal} / MO`}
          </button>

          <p className="text-center text-[10px] text-[#8e8e93] leading-snug">
            {selectedPlan === "annual"
              ? es
                ? `${pricing.zeroToday} hoy • Luego ${pricing.annualTotal}/año (${pricing.annualPerMonth}/mes). Cancela cuando quieras en ${storeName}.`
                : `${pricing.zeroToday} today • Then ${pricing.annualTotal}/year (${pricing.annualPerMonth}/mo). Cancel anytime in ${storeName}.`
              : es
              ? `${pricing.monthlyTotal} facturado mes a mes. Cancela cuando quieras en ${storeName}.`
              : `${pricing.monthlyTotal} billed monthly. Cancel anytime in ${storeName}.`}
          </p>

          {!isNative && (
            <div className="grid grid-cols-2 gap-2">
              <a
                href={APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-white flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>App Store</span>
                <span>↗</span>
              </a>
              <a
                href={GOOGLE_PLAY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-[#d7ff00] flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Google Play</span>
                <span>↗</span>
              </a>
            </div>
          )}

          {/* Legal Compliance & Restore Purchases */}
          <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-1 text-[10px] text-[#8e8e93]">
            <button
              type="button"
              onClick={() => onOpenLegal?.("terms")}
              className="underline hover:text-white transition-colors"
            >
              {es ? "Términos" : "Terms"}
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onOpenLegal?.("privacy")}
              className="underline hover:text-white transition-colors"
            >
              {es ? "Privacidad" : "Privacy"}
            </button>
            {onRestorePurchases && (
              <>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => {
                    haptic.selection();
                    onRestorePurchases();
                  }}
                  className="underline hover:text-[#d7ff00] transition-colors"
                >
                  {es ? "Restaurar Compras" : "Restore Purchases"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
