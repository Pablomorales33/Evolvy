# 📅 Resumen del Día y Plan para Próxima Sesión (Evolvy)
**Última actualización:** 15 de diciembre de 2026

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

## 🎯 Plan para Mañana — Miércoles 16 de diciembre de 2026

- [ ] **1. Evolvy iOS (App Store — sin Mac, desde Windows) — PRIORIDAD #1:**
  - **Apple Developer Program PAGADO (15 dic, 99 €)** — en espera de correo de activación (24–48 h).
  - Añadir plataforma iOS en Capacitor (`@capacitor/ios` + `npx cap add ios`), verificar **Sign in with Apple** (requisito obligatorio de Apple) y configurar compilación en la nube gratis con **Codemagic** (Mac M2) para subir `.ipa` a **TestFlight** y probarlo en el **iPhone 14 Pro**.
  - Al activarse App Store Connect: crear app `tech.novasaas.evolvy`, suscripciones `evolvy_pro_annual` (7 días gratis) y `evolvy_pro_monthly`, conectar a **RevenueCat** (`VITE_REVENUECAT_APPLE_KEY`) y solicitar **Apple Small Business Program (15% comisión)**.
- [ ] **2. Distribución US (YouTube Shorts + GeeLark US):**
  - Programar **Shorts v2 App-Showcase (`#11` al `#20`)** en YouTube Shorts `@getevolvy`.
  - En GeeLark (`Evolvy US TikTok #1`, 🇺🇸 Nueva York, Wallet `$5.50` + IPRoyal 2 GB): probar registro limpio en TikTok tras tocar `Skip` y ver 5 vídeos como invitado.
- [ ] *(Antes del 15 feb 2027 — `v1.0.5` Android)*: activar `minifyEnabled true` (R8) en `android/app/build.gradle`.
