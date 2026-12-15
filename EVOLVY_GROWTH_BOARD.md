# 📈 EVOLVY GROWTH BOARD — Tablero Maestro del Escuadrón

> **App activa:** Evolvy (`tech.novasaas.evolvy`)  
> **Mercado objetivo principal:** Norteamérica (EE.UU. / Canadá — inglés nativo US, precios en `$`)  
> **Norte estratégico:** Ser la app #1 de entrenamiento de fuerza e hipertrofia por calidad premium, cero fricción en el gimnasio y crecimiento sostenido de suscriptores Pro.  
> **Última actualización:** 11 de diciembre de 2026

---

## 🎯 Estado Actual y Hitos Críticos

| Área | Estado Actual | Siguiente Hito | Fecha Objetivo |
| :--- | :--- | :--- | :--- |
| **Google Play (Release)** | **¡PUBLICADA EN VIVO (`v1.0.4`)** + **6 posters US limpios** y título `Evolvy: Gym & Strength Tracker` actualizados (11 dic) + **10 usuarios reales** en RevenueCat (DE/IN/TH/ES/US) | Conseguir primeras 5–10 reseñas reales y monitorear primeros trials | Dic 2026 |
| **Monetización (RevenueCat)** | **100% VERIFICADO en móvil real (`v1.0.4`)** + Compras anónimas/logueadas OK + **Cuota 15% ACTIVA** en `Novasaas.tech` | Monitorear primeros trials reales al abrir Producción | ~7 dic 2026 |
| **ASO (US English)** | **6 posters US premium (00–05) regenerados estilo Ladder/Hevy** y verificados visualmente (`play_store_assets/posters/`) | Subir los nuevos posters EN + título `Evolvy: Gym & Strength Tracker` en Google Play Console | Al abrir Producción (~7 dic) |
| **UX / Diseño Premium** | Walkthrough 5 pasos + Tema Oscuro/Claro/Sistema + Confirmación Atrás Android | Primera auditoría **Mobbin** de Onboarding (`WelcomeStoriesView`) y Paywall (`ProModal`) | Fase 3 |
| **Marketing (Content Engine)** | **4 canales US activos:** TikTok `@evolvy.fit` (10 prog.), IG `@evolvy.fit` (#01–#02), YouTube Shorts `@getevolvy` (banner + #01–#02), Reddit (`r/droidappshowcase` + `r/SideProject` con vídeo y comentarios) + **20/20 Reels y portadas** | Terminar de programar Shorts `#03`–`#10`, subir IG `#03` y preparar Lote 2 con pantallas reales de Evolvy | 12 dic 2026 |
| **QA & Estabilidad** | `npm run lint` (`tsc --noEmit`) = 0 errores, 0 crashes reportados por 15 testers | Conectar Chrome remoto para QA visual automático en `localhost:3000` | Inmediato |

---

## 📊 KPIs Objetivo (Post-Lanzamiento a Producción)

| KPI | Objetivo Inicial (Mes 1) | Objetivo Excelencia (Mes 3+) | Valor Actual |
| :--- | :--- | :--- | :--- |
| Conversión ficha Play Store (Visitas → Descargas) | ≥ 25% | ≥ 35% | *Pendiente Producción* |
| Activación (Descarga → 1.er entreno registrado) | ≥ 45% | ≥ 60% | *Pendiente Producción* |
| Inicio de prueba gratuita 7 días (Trial Start) | ≥ 12% | ≥ 20% | *Pendiente Producción* |
| Conversión Trial → Suscriptor Pro | ≥ 35% | ≥ 45% | *Pendiente Producción* |
| Valoración media Google Play | ≥ 4.6 ★ | ≥ 4.8 ★ | *Pendiente Producción* |

---

## 🔥 Backlog Priorizado (Top Mejoras por Impacto en Suscriptores)

| Prioridad | Área / Agente | Iniciativa | Impacto Esperado | Esfuerzo | Estado |
| :---: | :--- | :--- | :---: | :---: | :--- |
| **P0** | CRO / QA | Probar compra real con tester de licencia en el móvil y confirmar evento en RevenueCat + hacer `git push` del commit `97b14ad` | Crítico | S | **Completado (5 dic — v1.0.4 verificada en móvil)** |
| **P0** | Release | Enviar solicitud de Acceso a Producción el Día 14 (7 dic) | Crítico | S | **¡APROBADA A LA PRIMERA! (8 dic)** |
| **P0** | CRO / UX | Corregir 2 bugs en `ProModal.tsx` / `WelcomeStoriesView.tsx`: timeline de 7 días visible en Plan Mensual e inconsistencia `$` vs `€` | Crítico | S | Completado (2 dic) |
| **P1** | UX (Mobbin) + CRO | Aplicar mejoras de Auditoría #1 (estilo Ladder/Hevy/Fitbod): paywall compacto con `3,33 €/mes` protagonista, dividir Stage 4 (4A Reveal → 4B Trial) y añadir trigger Pro post-PR en `WorkoutSummaryModal.tsx` | Alto | M | Completado (2 dic) |
| **P1** | Competencia | Benchmark directo de nicho: Hevy ($24/año), Strong ($30/año), Fitbod ($80–96/año) y Ladder ($180/año) con pantallas Mobbin | Alto | S | Completado (2 dic) |
| **P1** | Marketing | Generar lote de 20 Reels US con ElevenLabs (Liam/Adam) + B-Roll + música electrónica `-10 dB` + 20 portadas premium | Alto | S | **Completado (8 dic — 20/20 listos)** |
| **P2** | ASO | Regenerar los 6 posters de Google Play (`00`–`05`) en **inglés US premium estilo Ladder/Hevy** con contraste limpio y títulos alineados | Alto | S | Completado (4 dic) |

---

## 🗂️ Registro de Ciclos (Daily Briefs & Auditorías Semanales)

### 2026-12-06 — Daily Brief #4 (Día 13/14 — ¡24h para Producción!)
- **Hito:** ¡Mañana lunes **7 de diciembre** es el **Día 14**! Checklist previo de hoy: subir los **6 nuevos posters US** en Google Play Console (`Fichas de Play Store → Editar ficha predeterminada`), confirmar el título limpio `Evolvy: Gym & Strength Tracker` y hacer `git commit + push` de los últimos fixes de `v1.0.4` (`versionCode 5`).
- **Marketing (US English):** Pieza #4 lista — ángulo *Pain / Notes App vs. Progressive Overload* en inglés US (`$3.33/mo`, 7-day free trial).
- **Micro-mejora propuesta:** Actualizar `RESPUESTAS_ACCESO_PRODUCCION.md` (preguntas 8 y 9) para mencionar también la `v1.0.4` (`code 5`) y las mejoras verificadas en dispositivo real antes de enviarla mañana.

### 2026-12-05 — Daily Brief #3 (Día 12/14 — Foco US English)
- **Hito:** Faltan solo **2 días** para solicitar Acceso a Producción (~lunes 7 dic). Recordatorios clave de hoy: hacer `git push` del commit `97b14ad`, probar 1 compra real con tester de licencia en el móvil y subir los 6 nuevos posters US en Play Console.
- **Marketing (US English):** Pieza #3 lista — ángulo *VS Ladder ($180/yr) & Fitbod ($95/yr)* en inglés nativo US (`$3.33/mo`, 7-day free trial).
- **Micro-mejora propuesta:** Activar `minifyEnabled true` (R8) en `build.gradle` cuando preparemos `v1.0.4` (`versionCode 5`) para resolver el aviso DEX de Play Console y reducir el tamaño del `.aab`.

### 2026-12-04 — Daily Brief #2 (Día 11/14)
- **Hito:** Faltan solo **3 días** para solicitar Acceso a Producción (~7 dic). Prioridad #1 hoy: confirmar si `v1.0.3` ya fue aprobada en Prueba cerrada y validar 1 suscripción real de prueba en **RevenueCat**.
- **Marketing:** Pieza #2 lista — ángulo *Ciencia / Recuperación Muscular* ("Por esto te estancas en press de banca") con estructura de vídeo premium (20 s).
- **Micro-mejora propuesta:** Hacer un `git commit` limpio del paquete `v1.0.4` + skills + marketing para dejar respaldo seguro antes del fin de semana, y preparar la auditoría visual de los 3 primeros posters de Play Store.

### 2026-12-03 — Daily Brief #1 (Día 10/14)
- **Hito:** Faltan **4 días** para solicitar Acceso a Producción (~7 dic). Comprobar hoy si `v1.0.3` ya pasó revisión en Play Console para hacer la prueba real de suscripción en RevenueCat.
- **Marketing:** Pieza #1 lista — ángulo *VS Ladder/Fitbod* (3,33 €/mes vs 180 €/año) con guion corto de 20 s y prompt cinematográfico premium.
- **Micro-mejora propuesta:** Auditar con el agente ASO los 3 primeros posters de Google Play (`Evolvy/play_store_assets/posters/`) para alinearlos con los nuevos ángulos de conversión antes de abrir Producción.

### 2026-12-02 — Auditoría Mobbin + CRO #1 (Onboarding y Paywall)
- **Referencias iOS revisadas en Mobbin:** Runna, Bevel y Centr.
- **Hallazgos clave:** Detectados 2 bugs reales de confianza/conversión (timeline 7 días mostrado en Plan Mensual y mezcla `$`/`€`) + 4 mejoras de alto impacto (jerarquía de precio en Anual, CTA *sticky*, separar Plan Reveal de Paywall en Stage 4 y copy EN más humano).
- **Pendiente de aprobación:** Implementar el paquete de mejoras en `ProModal.tsx` y `WelcomeStoriesView.tsx` para la `v1.0.4`.

### 2026-12-02 — Fundación del Sistema Multi-Agente (Fase 2)
- **Completado:** Creada regla global del workspace (`AGENTS.md`), instaladas las 7 skills del escuadrón en `.agents/skills/` (`studio-growth-coordinator`, `studio-competitor-intel`, `studio-premium-ux-mobbin`, `studio-cro-subscriptions`, `studio-aso-optimizer`, `studio-content-marketing`, `studio-qa-release`), conectado **Mobbin MCP** e inicializado este `EVOLVY_GROWTH_BOARD.md`.
- **Siguiente paso sugerido:** Lanzar la primera auditoría **Mobbin + CRO** sobre el Onboarding y el Paywall de Evolvy, o configurar el **Daily Brief** automático con `/automation`.
