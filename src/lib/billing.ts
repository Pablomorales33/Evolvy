import { Capacitor } from "@capacitor/core";
import { Purchases, LOG_LEVEL, PurchasesPackage, PurchasesOfferings } from "@revenuecat/purchases-capacitor";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../firebase";

export const isNative = Capacitor.isNativePlatform();
export const platform = Capacitor.getPlatform(); // 'android' | 'ios' | 'web'
export const GOOGLE_PLAY_URL =
  "https://play.google.com/store/apps/details?id=tech.novasaas.evolvy";
export const APP_STORE_URL =
  "https://apps.apple.com/app/gym-strength-tracker-evolvy/id6848092942";

// Public RevenueCat API Keys (configurables vía .env)
const REVENUECAT_GOOGLE_KEY =
  import.meta.env.VITE_REVENUECAT_GOOGLE_KEY || "goog_placeholder_evolvy_android";
const REVENUECAT_APPLE_KEY =
  import.meta.env.VITE_REVENUECAT_APPLE_KEY || "appl_placeholder_evolvy_ios";
const ENTITLEMENT_ID =
  import.meta.env.VITE_REVENUECAT_ENTITLEMENT_ID || "pro";

let isInitialized = false;

/**
 * Inicializa el SDK de pagos nativos (Google Play / Apple StoreKit) sólo si estamos en app móvil.
 * En web no ejecuta nada para evitar llamadas o dependencias innecesarias.
 */
export async function initBilling(userId?: string): Promise<void> {
  if (!isNative) return;

  const apiKey = platform === "android" ? REVENUECAT_GOOGLE_KEY : REVENUECAT_APPLE_KEY;

  try {
    if (import.meta.env.DEV) {
      await Purchases.setLogLevel({ level: LOG_LEVEL.DEBUG });
    }

    await Purchases.configure({
      apiKey,
      appUserID: userId || null,
    });

    isInitialized = true;
    console.log(`[Billing] RevenueCat configurado para ${platform} con usuario:`, userId || "anónimo");
  } catch (err) {
    console.warn("[Billing] Error al inicializar RevenueCat nativo:", err);
  }
}

/**
 * Vincula la sesión nativa de Google Play / Apple con el ID de usuario de Firebase.
 */
export async function identifyUser(userId: string): Promise<void> {
  if (!isNative) return;
  try {
    if (!isInitialized) {
      await initBilling(userId);
    } else {
      await Purchases.logIn({ appUserID: userId });
    }
  } catch (err) {
    console.warn("[Billing] Error al identificar usuario en RevenueCat:", err);
  }
}

export interface PurchaseResult {
  success: boolean;
  mode: "google_play" | "apple_store" | "web";
  isPro?: boolean;
  userCancelled?: boolean;
  error?: string;
}

/**
 * Selector inteligente de pagos:
 * - Si está en Android / iOS nativo: abre la hoja de pago nativa (Google Play Billing con Google Pay / Apple StoreKit).
 * - En Android NUNCA se invoca Stripe para cumplir al 100% con la política de monetización de Google Play Store.
 */
export async function purchasePlan(
  planType: "annual" | "monthly",
  userId?: string
): Promise<PurchaseResult> {
  // -------------------------------------------------------------
  // RUTA 1: MÓVIL NATIVO -> GOOGLE PLAY BILLING / GOOGLE PAY
  // -------------------------------------------------------------
  if (isNative || platform === "android" || platform === "ios") {
    try {
      if (!isInitialized) {
        await initBilling(userId);
      }

      // Obtener los paquetes configurados en Google Play / App Store
      const offerings: PurchasesOfferings = await Purchases.getOfferings();
      const currentOffering = offerings.current;

      let targetPackage: PurchasesPackage | undefined;

      if (currentOffering && currentOffering.availablePackages.length > 0) {
        if (planType === "annual") {
          targetPackage =
            currentOffering.annual ||
            currentOffering.availablePackages.find(
              (p) =>
                p.packageType === "ANNUAL" ||
                p.identifier.toLowerCase().includes("annual") ||
                p.identifier.toLowerCase().includes("year")
            ) ||
            currentOffering.availablePackages[0];
        } else {
          targetPackage =
            currentOffering.monthly ||
            currentOffering.availablePackages.find(
              (p) =>
                p.packageType === "MONTHLY" ||
                p.identifier.toLowerCase().includes("monthly") ||
                p.identifier.toLowerCase().includes("month")
            ) ||
            currentOffering.availablePackages[1] ||
            currentOffering.availablePackages[0];
        }
      }

      if (!targetPackage) {
        // En modo desarrollo / emulador sin cuenta de Play Store configurada
        if (import.meta.env.DEV) {
          console.warn(
            "[Billing] No se encontraron productos activos de Google Play. Simulando activación Pro en desarrollo..."
          );
          if (userId) {
            await setDoc(
              doc(db, "users", userId),
              {
                isPro: true,
                proPlan: planType,
                proSource: "google_play_dev_sandbox",
                proUpdatedAt: Date.now(),
              },
              { merge: true }
            );
          }
          return {
            success: true,
            mode: "google_play",
            isPro: true,
          };
        }

        return {
          success: false,
          mode: platform === "android" ? "google_play" : "apple_store",
          error:
            platform === "android"
              ? "Las suscripciones están configurándose en Google Play Console. Inténtalo de nuevo más tarde."
              : "No se encontraron productos activos en App Store Connect.",
        };
      }

      // Invocar el diálogo nativo de Google Play Billing / Google Pay
      const purchaseResult = await Purchases.purchasePackage({
        aPackage: targetPackage,
      });

      const isProActive = Boolean(
        purchaseResult.customerInfo.entitlements.active[ENTITLEMENT_ID]
      );

      if (isProActive && userId) {
        // Sincronizar estado en Firestore
        await setDoc(
          doc(db, "users", userId),
          {
            isPro: true,
            proPlan: planType,
            proSource: platform === "android" ? "google_play" : "apple_store",
            proUpdatedAt: Date.now(),
          },
          { merge: true }
        );
      }

      return {
        success: isProActive,
        mode: platform === "android" ? "google_play" : "apple_store",
        isPro: isProActive,
      };
    } catch (err: any) {
      // Si el usuario canceló la hoja de compra de Google Play
      if (err?.userCancelled) {
        return {
          success: false,
          mode: platform === "android" ? "google_play" : "apple_store",
          userCancelled: true,
        };
      }
      console.error("[Billing] Error en compra nativa:", err);
      return {
        success: false,
        mode: platform === "android" ? "google_play" : "apple_store",
        error:
          err?.message ||
          (platform === "ios"
            ? "No se pudo procesar la suscripción en App Store."
            : "No se pudo procesar la suscripción en Google Play."),
      };
    }
  }

  // -------------------------------------------------------------
  // RUTA 2: VERSIÓN WEB DE ESCRITORIO
  // -------------------------------------------------------------
  try {
    const res = await fetch("/api/stripe/create-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, planType }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return { success: true, mode: "web" };
      }
    }
  } catch (err: any) {
    console.info("[Billing] Checkout web sin servidor Stripe activo; redirigiendo a Google Play.", err?.message || "");
  }

  // Fallback limpio en Firebase Hosting estático: llevar a la app oficial en Google Play
  window.open(GOOGLE_PLAY_URL, "_blank", "noopener,noreferrer");
  return { success: true, mode: "web" };
}

export interface LocalizedPricing {
  annualTotal: string;
  annualPerMonth: string;
  monthlyTotal: string;
  zeroToday: string;
  isLiveStorePrice: boolean;
}

export function getDefaultPricing(es: boolean): LocalizedPricing {
  return es
    ? {
        annualTotal: "39,99 €",
        annualPerMonth: "3,33 €",
        monthlyTotal: "6,99 €",
        zeroToday: "0,00 €",
        isLiveStorePrice: false,
      }
    : {
        annualTotal: "$39.99",
        annualPerMonth: "$3.33",
        monthlyTotal: "$6.99",
        zeroToday: "$0.00",
        isLiveStorePrice: false,
      };
}

/**
 * Obtiene los precios localizados reales de Google Play / App Store vía RevenueCat.
 * En web o si aún no cargan las ofertas, devuelve los precios coherentes por idioma.
 */
export async function getLocalizedPricing(es: boolean): Promise<LocalizedPricing> {
  const fallback = getDefaultPricing(es);
  if (!isNative) return fallback;

  try {
    if (!isInitialized) {
      await initBilling();
    }

    const offerings: PurchasesOfferings = await Purchases.getOfferings();
    const current = offerings.current;
    if (!current || current.availablePackages.length === 0) return fallback;

    const annualPkg =
      current.annual ||
      current.availablePackages.find(
        (p) =>
          p.packageType === "ANNUAL" ||
          p.identifier.toLowerCase().includes("annual") ||
          p.identifier.toLowerCase().includes("year")
      );

    const monthlyPkg =
      current.monthly ||
      current.availablePackages.find(
        (p) =>
          p.packageType === "MONTHLY" ||
          p.identifier.toLowerCase().includes("monthly") ||
          p.identifier.toLowerCase().includes("month")
      );

    const locale = es ? "es-ES" : "en-US";
    const currencyCode =
      annualPkg?.product?.currencyCode ||
      monthlyPkg?.product?.currencyCode ||
      (es ? "EUR" : "USD");

    const formatAmount = (amount: number) => {
      try {
        return new Intl.NumberFormat(locale, {
          style: "currency",
          currency: currencyCode,
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(amount);
      } catch {
        return `${amount.toFixed(2)} ${currencyCode}`;
      }
    };

    return {
      annualTotal: annualPkg?.product?.priceString || fallback.annualTotal,
      annualPerMonth:
        typeof annualPkg?.product?.price === "number" && annualPkg.product.price > 0
          ? formatAmount(annualPkg.product.price / 12)
          : fallback.annualPerMonth,
      monthlyTotal: monthlyPkg?.product?.priceString || fallback.monthlyTotal,
      zeroToday: formatAmount(0),
      isLiveStorePrice: Boolean(annualPkg || monthlyPkg),
    };
  } catch (err) {
    console.warn("[Billing] Usando precios fallback:", err);
    return fallback;
  }
}

export interface RestoreResult {
  success: boolean;
  isPro: boolean;
  message: string;
}

/**
 * Restaura compras previas (Obligatorio por Apple App Store Guideline 3.1.1 y recomendado en Google Play)
 */
export async function restorePurchases(userId?: string): Promise<RestoreResult> {
  if (!isNative) {
    return {
      success: true,
      isPro: false,
      message:
        "En la versión web, tus suscripciones están vinculadas automáticamente a tu correo y cuenta de inicio de sesión.",
    };
  }

  try {
    if (!isInitialized) {
      await initBilling(userId);
    }

    const { customerInfo } = await Purchases.restorePurchases();
    const isPro = Boolean(customerInfo.entitlements.active[ENTITLEMENT_ID]);

    if (isPro && userId) {
      await setDoc(
        doc(db, "users", userId),
        {
          isPro: true,
          proSource: platform === "android" ? "google_play" : "apple_store",
          proUpdatedAt: Date.now(),
        },
        { merge: true }
      );
    }

    return {
      success: true,
      isPro,
      message: isPro
        ? "¡Membresía Evolvy Pro restaurada con éxito!"
        : "No se encontraron suscripciones activas vinculadas a esta cuenta de Google / Apple.",
    };
  } catch (err: any) {
    console.error("[Billing] Error al restaurar compras:", err);
    return {
      success: false,
      isPro: false,
      message: err?.message || "Error al conectar con la tienda para restaurar compras.",
    };
  }
}
