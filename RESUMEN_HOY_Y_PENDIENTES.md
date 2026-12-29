# 📅 Resumen del Día y Plan para Próxima Sesión (Evolvy)
**Última actualización:** 23 de diciembre de 2026 (22:15)

---

## ✅ Completado Hasta Hoy (15 de diciembre de 2026)

1. **Google Play Store (Producción — En Vivo):**
   - `Evolvy v1.0.4` (`versionCode 5`) publicada en **177 países + resto del mundo** (`tech.novasaas.evolvy`), con **50% de tasa de conversión** inicial en la ficha.
   - Subidos los **6 posters US limpios** (`play_store_assets/posters/`, sin marca de agua `AI`) y actualizado el título limpio **`Evolvy: Gym & Strength Tracker`**.
   - **Usuarios reales confirmados en RevenueCat (Producción, sin Sandbox):** **12 clientes activos** desde **Alemania 🇩🇪, India 🇮🇳, Tailandia 🇹🇭, España 🇪🇸 y Estados Unidos 🇺🇸**.

2. **Web Oficial (`evolvy-8fc9a.web.app`):**
   - Sincronizada con `v1.0.4`, precios actualizados y botones directos a Google Play en modo web.

3. **Distribución Activa en 4 Canales US:**
   - **Reddit:** Post #1 verificado en `r/droidappshowcase` (10 dic) + **Post #2 nativo con vídeo `#11` en `r/SideProject` (11 dic)** con primer comentario respondido rápido (y gran feedback ASO: probar `02_poster_workout_player.png` en posición #1).
   - **TikTok `@evolvy.fit`:** bio actualizada (`Get "Evolvy" on Google Play`) + **10 vídeos (`#01`–`#10`) programados** (8–17 dic a las 18:00 Madrid).
   - **YouTube Shorts `@getevolvy`:** canal creado + banner `2048×1152` + enlace clicable a Google Play + país EE.UU. + Shorts `#01`, `#02` subidos (en proceso `#03`–`#10`).
   - **Instagram `@evolvy.fit`:** cuenta Creador + carrusel `4:5` + Reels `#01` y `#02` publicados.

4. **Fábrica de Contenido v2 "App-Showcase" (`Evolvy/marketing/`, 15 dic):**
   - **Diagnóstico TikTok confirmado:** ~90% Europa (47.5% España, 0% EE.UU.) por operar desde España → techo de ~150 vistas; para TikTok EE.UU. se requerirá cuenta nacida en EE.UU. (GeeLark + proxy residencial US o móvil US).
   - **Actualizado `render_reel_pro.py` a v2 App-Showcase:** intercala automáticamente **2 pantallas reales de Evolvy** (`INSIDE EVOLVY APP` con zoom Ken Burns suave) entre el B-roll + música electrónica sin copyright (`-10 dB`) + voces Liam/Adam.
   - **Re-renderizados `#11`–`#20` en v2** (+ `#02` demo `evolvy_us_02_v2_showcase.mp4`) con **0 créditos ElevenLabs gastados** (~5,380 restantes) y **20/20 portadas premium** en `marketing/covers/`.

5. **Infraestructura US & Apple Developer Program (15 dic):**
   - **Apple Developer Program PAGADO (99,00 € vía web)** — ahorrando 21 € frente a la app iOS; a la espera del correo de activación de Apple (24–48 h).
   - **GeeLark Cloud Phone US (`1. Evolvy US TikTok #1`):** Android 15 configurado en **Nueva York, EE.UU.** con proxy residencial **IPRoyal** (2 GB, SOCKS5, Sticky 7 días) y **$5.50 en Wallet** (~780 min disponibles). Pendiente retomar el registro limpio en TikTok tras enfriamiento de 24 h.

---

## 🎯 Progreso de Hoy — Miércoles 16 de diciembre de 2026

- [x] **1. Evolvy iOS — Fase 1 (Código y Compilación Nube) COMPLETADA (`20c2aef`):**
  - **Apple Developer Program ACTIVO** ✅.
  - Proyecto nativo iOS (`ios/`, Capacitor 8 + Swift Package Manager) generado y sincronizado con 5 plugins nativos.
  - Icono `1024×1024` opaco + Splash `#0a0a0a`, `Info.plist` (`NSFaceIDUsageDescription` + `ITSAppUsesNonExemptEncryption = false`), textos de paywall adaptados a App Store en iOS (`ProModal.tsx`, `WelcomeStoriesView.tsx`, `billing.ts`) y `codemagic.yaml` listo.
  - Confirmado que Evolvy usa email/password + Face ID (sin Google Sign-In), por lo que no requiere Sign in with Apple en v1.0. `npm run lint` = 0 errores.
- [x] **2. App Store Connect (Pasos 1–3) COMPLETADOS:**
  - Bundle ID `tech.novasaas.evolvy` registrado en Apple Developer.
  - App **`Gym & Strength Tracker: Evolvy`** creada en App Store Connect (`evolvy-ios-001`, Inglés EE. UU.).
  - Clave API `Codemagic` (rol Administración) generada en App Store Connect.
- [x] **3. Codemagic + Primer Build iOS en TestFlight (iPhone 14 Pro) — COMPLETADO (`140e1af`):**
  - Cuenta Codemagic conectada a GitHub (`Pablomorales33/Evolvy`) + integración `EvolvyAppStoreConnect` activa (🟢) + grupo `evolvy_env` creado.
  - Compilado y firmado automáticamente `App.ipa` (19.59 MB) en Mac mini M2 en la nube (sin Mac físico) y subido a **App Store Connect → TestFlight (`1.0 (3)`)**.
  - **Evolvy instalada y probada en el iPhone 14 Pro de Pablo** vía TestFlight — ¡se ve fina a la primera! 🎉📱

---

## 🎯 Progreso de Hoy — Jueves 17 de diciembre de 2026

- [x] **1. 3 Mejoras UX Críticas implementadas y subidas a GitHub (`c9e7c7a`):**
  - **Chat Coach Sam IA real** (`src/lib/coachAi.ts` + `CommunityView.tsx`): conectado a Gemini 2.5 Flash con historial, idioma ES/EN y volumen semanal + motor inteligente offline de respaldo + indicador *"escribiendo..."* + chips rápidos. Eliminada la respuesta fija y la tarjeta fake de *"Voice Note"*.
  - **Adiós al vídeo placeholder** (`CommunityView.tsx`): sustituido por tarjeta interactiva *"Plan de la Semana"* (cero botones Play muertos para pasar Apple Review Guideline 2.1).
  - **Intro animado estilo Ladder** (`src/components/SplashIntro.tsx` + `src/App.tsx`): intro de 1.5s con mancuerna Volt Lime y desvanecimiento suave hacia la app. `npm run lint` = 0 errores.
- [x] **2. Suscripciones iOS en App Store Connect COMPLETADAS (`En preparación para el envío`):**
  - Grupo **`Evolvy Pro`** con localización `Inglés (EE. UU.)`.
  - **`evolvy_pro_annual`** (`$39.99/año` + oferta de introducción **7 días gratis**).
  - **`evolvy_pro_monthly`** (`$6.99/mes`).
- [x] **3. Posters oficiales iPhone App Store generados:**
  - 5 posters US en `1290×2796` RGB sin transparencia listos en `Evolvy/app_store_assets/iphone/`.

---

## 🚀 Progreso de Hoy — Viernes 18 de diciembre de 2026

- [x] **1. RevenueCat iOS 100% conectado (`Evolvy (App Store)`):**
  - Generada y subida clave `SubscriptionKey_MN57APS6VD.p8` en RevenueCat con Bundle ID `tech.novasaas.evolvy`.
  - Creados productos `evolvy_pro_annual` y `evolvy_pro_monthly`, vinculados al entitlement `pro` y al offering `default` (`$rc_annual` y `$rc_monthly`).
- [x] **2. Codemagic Build Final (`1.0 (4)`) COMPLETADO:**
  - Añadida `VITE_REVENUECAT_APPLE_KEY` al grupo `evolvy_env` en Codemagic y compilado el build `1.0 (4)` con las 3 mejoras UX + pagos Apple reales.
- [x] **3. Evolvy iOS ENVIADA A REVISIÓN EN EL APP STORE (`1.0 Pendiente de revisión`):** 🎉🚀
  - Generados posters exactos para iPhone 6.1"/6.3" (`1179×2556` en `app_store_assets/iphone_6_1/`) e iPad 13" (`2064×2752` en `app_store_assets/ipad_13/`).
  - Ficha completa en Inglés EE. UU. (*Gym & Strength Tracker: Evolvy*, subtítulo `AI Coach, Sets & Recovery Map`, keywords, descripción, URLs, copyright `2026 NovaSaaS`, edad `4+`, privacidad publicada, precio `Gratis`, 174 países/regiones excluyendo China continental, build `1.0 (4)` seleccionado).
  - Enviada a revisión de Apple (`1 artículo enviado`, respuesta estimada en 24–48 h).

---

## 🎯 Progreso de Hoy — Sábado 19 de diciembre de 2026

- [x] **1. Respuesta completa a Apple App Review (`Guideline 2.1 - Information Needed`) y Reenvío:**
  - Grabado y adjuntado vídeo real en el **iPhone 14 Pro** (`1.0 (4)`) mostrando intro animado, registro de series, Coach Sam IA, eliminación de cuenta y paywall Pro.
  - Respondidos los 7 puntos requeridos en inglés tanto en **Revisión de apps** como en **`Notas`** de `Versión 1.0`.
  - Completados idioma y captura de revisión en **`Evolvy Pro Annual`** y preparado el borrador conjunto de suscripciones (`Evolvy Pro` + Annual + Monthly).
  - Pulsado **`Actualizar revisión` → `Volver a enviar a revisión de apps`** (de vuelta en cola de Apple).

---

## 🚀 Progreso de Hoy — Domingo 20 de diciembre de 2026

- [x] **1. Coach Sam IA al 100% en vivo (`246531a`, `698efea`):**
  - Actualizado `coachAi.ts` con contexto real del atleta (nombre, nivel, objetivo, Readiness %, músculos frescos/fatigados, rutina activa y ejercicios de hoy) y modelo **`gemini-3.5-flash-lite`** verificado en vivo.
  - Configurada `VITE_GEMINI_API_KEY` en `.env` local y en **Codemagic (`evolvy_env`)** junto con `VITE_REVENUECAT_APPLE_KEY`.
- [x] **2. iOS Build `1.0 (5)` compilado y subido a TestFlight:**
  - Compilado y firmado en Codemagic con Coach Sam IA en vivo + pagos Apple activos (`1.0 (4)` sigue pendiente en Apple Review).
- [x] **3. Web (`https://evolvy-8fc9a.web.app`) actualizada y en vivo:**
  - Desplegada en Firebase Hosting (`--project evolvy-8fc9a`) con Coach Sam IA en vivo + Plan Semanal + Intro animado.
- [x] **4. Android `v1.0.5` (`versionCode 6`) + R8 compilado, firmado y enviado a Google Play:**
  - Activado `minifyEnabled true` (cumplimiento Google Play antes de feb 2027), generado [Evolvy-v1.0.5-release.aab](Evolvy-v1.0.5-release.aab) (16.1 MB) y enviado a Producción en Google Play Console.

---

## 🏆 Hito Histórico — Lunes 21 de diciembre de 2026

- [x] **¡EVOLVY APROBADA EN APPLE APP STORE (`1.0 for iOS`)!** 🎉🚀📱
  - Enlace oficial App Store: `https://apps.apple.com/app/gym-strength-tracker-evolvy/id6848092942`
  - Compilada, firmada y aprobada en **App Store** desde Windows sin Mac.

---

## 🚀 Progreso de Hoy — Miércoles 23 de diciembre de 2026

- [x] **1. Evolvy `1.0` confirmado `Listo para distribución` (🟢 LIVE en App Store):**
  - Enlace oficial activo: `https://apps.apple.com/app/gym-strength-tracker-evolvy/id6848092942`
- [x] **2. Web Oficial (`https://evolvy-8fc9a.web.app`) actualizada con App Store + Google Play (`25134dd`):**
  - Añadidos botones oficiales de **App Store** y **Google Play** en bienvenida, perfil y modal Pro.
- [x] **3. Evolvy iOS `1.0.1 (7)` + Suscripciones `Evolvy Pro` enviados juntos (`4 elementos enviados`):** 🎉🔥
  - Subida `MARKETING_VERSION` a `1.0.1` (`7ad9066`), liberados certificados antiguos en Apple Developer y compilado `1.0.1 (7)` en Codemagic con **Coach Sam IA en vivo** + **RevenueCat Apple**.
  - Enviados juntos: `1.0.1 (7)` + `Evolvy Pro Annual` + `Evolvy Pro Monthly` + grupo `Evolvy Pro`.

---

## 🚀 Progreso de Hoy — Viernes 25 de diciembre de 2026

- [x] **1. YouTube Shorts (`@getevolvy`) optimizado y con tracción orgánica:**
  - Confirmadas **+1,370 visualizaciones** en los primeros 6 Shorts (el #02 superó las 730 vistas).
  - Actualizados los **Enlaces del canal** en YouTube Studio (`Personalización -> Perfil -> Enlaces`) con **Google Play (Android)** y **App Store (iPhone)** (`https://apps.apple.com/app/gym-strength-tracker-evolvy/id6848092942`).
  - Iniciada la subida y programación de los Shorts v2 (`#11`–`#20`) con sus portadas de `Evolvy/marketing/covers/` y enlaces iOS + Android + Web.
- [x] **2. GeeLark US & TextVerified:**
  - Restaurado perfil `1. Evolvy US TikTok #1` y cargados **`$2.50`** en TextVerified (saldo actual restante: **`$1.75`**).
  - Pausado TikTok US en GeeLark temporalmente tras bloqueo en registro reciclado, priorizando YouTube Shorts y estrategia de promoción dirigida a EE. UU.
- [x] **3. Verificado TikTok Promote Web hacia EE. UU. (listo para cuando Apple apruebe `1.0.1`):**
  - Confirmado que desde el navegador web de TikTok (`Recarga y ahorra`, sin comisión 30% de Apple/Google) **sí permite segmentar ciudades/estados de EE. UU.** (Miami, etc.).
- [x] **4. Perfil de LinkedIn optimizado como Indie Hacker / Solopreneur:**
  - URL limpia actualizada a `https://www.linkedin.com/in/pablo-morales-novasaas/`.
  - Publicado post de lanzamiento de **Evolvy** con video en inglés y fijado en **Destacados** junto con `https://novasaas.tech/`.
  - Limpiadas experiencias antiguas (`Fiverr`, `Company: Self-Employed`), vinculada experiencia principal **`Solo Founder & Indie Hacker`** a **`Novasaas.tech`**, actualizado **Acerca de**, **Educación**, **Idiomas** y **Aptitudes** (`Google Stitch`, `Google AI Studio`, `React`, `TypeScript`, `Capacitor`, `Firebase`, `Gemini AI`, `Mobile App Development`).
  - Creada imagen oficial de producto ([evolvy_linkedin_card.jpg](marketing/evolvy_linkedin_card.jpg)) y actualizada ficha de proyecto **Evolvy** (`oct. 2026 – Actualidad`, asociada a `Novasaas.tech`).
- [x] **5. Web matriz `https://novasaas.tech/` actualizada y desplegada en vivo:**
  - Agregada **Evolvy** como **App #1 Oficial (`APP #1 · iOS & ANDROID`)** en `data.ts` (ES/EN) y `MetaLabWorkShowcase.tsx` con enlace a `https://evolvy.fit` y su nueva imagen oficial.
  - Verificados `npm run lint` (`0` errores), `npm run build` y `firebase-tools deploy --only hosting --project pablom-novasaas-portfolio`.

---

## 🏆 Progreso de Hoy — Lunes 28 de diciembre de 2026

- [x] **1. ¡Apple `1.0.1` + Suscripciones `Evolvy Pro` APROBADAS y en vivo!** 🎉🚀
  - En App Store Connect: **`1.0.1`** en verde (**`Listo para distribución`**).
  - Grupo **`Evolvy Pro`**, **`Evolvy Pro Annual`** (`evolvy_pro_annual`, 1 año) y **`Evolvy Pro Monthly`** (`evolvy_pro_monthly`, 1 mes) todos en verde (**`Aprobada`**).
- [x] **2. Apple App Store Small Business Program (comisión del 15%):**
  - Enviada solicitud oficial para `Team ID V6UP6LS7PZ` (*"Thank you for your submission"*). Pendiente de confirmación por correo.
- [x] **3. Apple Ads Advanced (`NovaSaaS Studio`) configurado:**
  - Vinculada la cuenta principal de App Store Connect (`Pablo Morales|21495979505|1`) en `https://app.searchads.apple.com/`.
  - Configurada facturación (`Spain`, `EUR`, `Europe/Madrid`, `Pablo Guillermo Morales`) y tarjeta guardada.
  - Iniciada campaña `Evolvy US - Core Keywords` (**`Resultados de búsqueda`** + **`Estados Unidos`**), pausada antes de publicar para verificar el crédito promocional.

---

## 🏆 Progreso de Hoy — Martes 29 de diciembre de 2026

- [x] **1. Precios unificados en iOS, Android y Web:**
  - Ajustados en **Google Play Console** (`evolvy_pro_annual` y `evolvy_pro_monthly`) a **`$39.99` / `$6.99`** (EE. UU.) y **`39,99 €` / `6,99 €`** (España), igualando el precio exacto de App Store y Web (`https://evolvy.fit/`).
- [x] **2. ¡Crédito promocional de $100 USD confirmado + 1ª campaña Apple Ads US lanzada!** 🎉🚀
  - Confirmado correo oficial de Apple Ads con **$100 USD de regalo** abonados en la cuenta.
  - Creada la campaña **`Evolvy US`** en `https://app.searchads.apple.com/`:
    - **Ubicación y país:** `Resultados de búsqueda` en **Estados Unidos**.
    - **Presupuesto diario:** **`€7.00 / día`** | **Estrategia:** `Gestionar pujas` (`€0.85` máx por toque, `Search Match` desactivado).
    - **12 palabras clave en concordancia Exacta:** `[gym tracker]`, `[workout log]`, `[workout tracker]`, `[workout planner]`, `[gym workout]`, `[strength training tracker]`, `[progressive overload]`, `[hypertrophy tracker]`, `[weightlifting log]`, `[lifting log]`, `[gym workout log]`, `[ai workout coach]`.

---

## 🎯 Siguientes Pasos

- [ ] **1. Revisar resultados de `Evolvy US` en Apple Ads (en 24–48h — jueves 31 de diciembre):**
  - Ver impresiones, toques, descargas y CPA por palabra clave en `https://app.searchads.apple.com/`.
  - Ajustar pujas (subir ligeramente si alguna palabra clave buena no tiene impresiones a `€0.85`, pausar las que no conviertan).
- [ ] **2. Lanzar 1ª prueba TikTok Promote Web hacia EE. UU.:**
  - Desde **navegador web** (sin comisión 30%), objetivo **"Más visitas al sitio web"** -> `https://evolvy.fit/`.
  - Segmentación: **Estados Unidos** (Florida/Miami, California/LA, NYC, Texas/Austin), **18–44 años**, intereses **Fitness / Gym / Weightlifting**, prueba pequeña (5–10 € / 2 días) con un video v2 (`#01`, `#02` o `#11`).
- [ ] **3. Completar subida/programación de Shorts `#12`–`#20`** en YouTube `@getevolvy` (usando `https://evolvy.fit/` en la descripción).
- [ ] **4. Vídeo corto personalizado "Welcome to Evolvy" (Muse Video 2 + ElevenLabs):**
  - Crear 1 clip corto estilo comercial de TV (5–8 seg, estética negra `#0a0a0a` + luz neón `#d7ff00`) + voz ElevenLabs + beat electrónico, optimizado en **Firebase Storage** para Onboarding y redes.
