const path = require('path');
const sharp = require('sharp');

const WIDTH = 1080;
const HEIGHT = 1920;

const FONT_DISPLAY = "'Arial Black', 'Segoe UI', Arial, sans-serif";
const FONT_SANS = "'Segoe UI', Arial, Helvetica, sans-serif";

const POSTERS_DATA = [
  {
    filename: '01_poster_dashboard.png',
    screenshot: '01_dashboard_home.png',
    eyebrow: 'STRENGTH &amp; HYPERTROPHY',
    line1: 'TRAIN SMARTER.',
    line2: 'LIFT HEAVIER.',
    subtitle: 'Adaptive daily workouts built for real progressive overload',
    accentColor: '#d7ff00',
  },
  {
    filename: '02_poster_workout_player.png',
    screenshot: '02_active_workout_player.png',
    eyebrow: 'ZERO-FRICTION GYM LOGGER',
    line1: 'LOG EVERY SET',
    line2: 'IN SECONDS.',
    subtitle: 'Smart rest timers, RPE tracking &amp; instant 1RM calculation',
    accentColor: '#d7ff00',
  },
  {
    filename: '03_poster_coach_chat.png',
    screenshot: '03_ai_routines.png',
    eyebrow: '24/7 AI COACH',
    line1: 'YOUR COACH.',
    line2: 'IN YOUR POCKET.',
    subtitle: 'Weekly briefs, form cues &amp; smart load adjustments',
    accentColor: '#d7ff00',
  },
  {
    filename: '04_poster_recovery.png',
    screenshot: '04_muscle_recovery.png',
    eyebrow: 'SQUADS &amp; RECOVERY',
    line1: 'STAY CONSISTENT.',
    line2: 'RECOVER FASTER.',
    subtitle: 'Live teammate cheers, weekly streaks &amp; muscle readiness',
    accentColor: '#d7ff00',
  },
  {
    filename: '05_poster_athlete_pro.png',
    screenshot: '05_evolvy_pro.png',
    eyebrow: 'TROPHY CASE &amp; ANALYTICS',
    line1: 'CRUSH EVERY',
    line2: 'PERSONAL RECORD.',
    subtitle: 'Track total volume, 1RM milestones &amp; monthly streaks',
    accentColor: '#d7ff00',
  },
];

async function generatePoster(data) {
  const screenshotPath = path.join(__dirname, '../play_store_assets/screenshots', data.screenshot);
  const outputPath = path.join(__dirname, '../play_store_assets/posters', data.filename);

  // Preserve exact aspect ratio of 627 x 985 screenshots with generous breathing room
  const screenW = 840;
  const screenH = 1320;
  const screenRadius = 42;

  const bezelPad = 14;
  const phoneW = screenW + bezelPad * 2; // 868
  const phoneH = screenH + bezelPad * 2; // 1348
  const phoneX = Math.round((WIDTH - phoneW) / 2); // 106
  const phoneY = 470;
  const screenX = phoneX + bezelPad;
  const screenY = phoneY + bezelPad;

  // 1. Mask screenshot with crisp rounded corners
  const screenMaskSvg = `
    <svg width="${screenW}" height="${screenH}">
      <rect x="0" y="0" width="${screenW}" height="${screenH}" rx="${screenRadius}" ry="${screenRadius}" fill="#ffffff"/>
    </svg>
  `;

  const resizedScreenshot = await sharp(screenshotPath)
    .resize(screenW, screenH, { fit: 'fill' })
    .composite([{ input: Buffer.from(screenMaskSvg), blend: 'dest-in' }])
    .png()
    .toBuffer();

  // 2. Matte Obsidian Background + Subtle Glow Behind Phone ONLY (never behind text!)
  const backgroundSvg = `
    <svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bgBase" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#07080a"/>
          <stop offset="55%" stop-color="#0a0c10"/>
          <stop offset="100%" stop-color="#050608"/>
        </linearGradient>
        <radialGradient id="phoneHalo" cx="50%" cy="62%" r="48%">
          <stop offset="0%" stop-color="${data.accentColor}" stop-opacity="0.18"/>
          <stop offset="55%" stop-color="${data.accentColor}" stop-opacity="0.04"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
        <pattern id="microGrid" width="48" height="48" patternUnits="userSpaceOnUse">
          <circle cx="24" cy="24" r="1" fill="#ffffff" fill-opacity="0.035"/>
        </pattern>
      </defs>

      <!-- Clean dark studio canvas -->
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bgBase)"/>
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#microGrid)"/>
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#phoneHalo)"/>

      <!-- Top Eyebrow Pill (clean geometric accent dot, no broken emojis) -->
      <g transform="translate(${WIDTH / 2}, 105)">
        <rect x="-220" y="-22" width="440" height="44" rx="22" ry="22" fill="#12151a" stroke="#d7ff00" stroke-opacity="0.45" stroke-width="1.5"/>
        <circle cx="-186" cy="0" r="5" fill="#d7ff00"/>
        <text x="8" y="6" font-family="${FONT_SANS}" font-size="18" font-weight="700" fill="#d7ff00" text-anchor="middle" letter-spacing="3">
          ${data.eyebrow}
        </text>
      </g>

      <!-- 2-Line High-Impact US Headline (Ladder / Superpower hierarchy) -->
      <text x="${WIDTH / 2}" y="226" font-family="${FONT_DISPLAY}" font-size="74" font-weight="900" fill="#ffffff" text-anchor="middle" letter-spacing="1">
        ${data.line1}
      </text>
      <text x="${WIDTH / 2}" y="312" font-family="${FONT_DISPLAY}" font-size="74" font-weight="900" fill="#d7ff00" text-anchor="middle" letter-spacing="1">
        ${data.line2}
      </text>

      <!-- High-Contrast Subtitle (100% legible over matte obsidian) -->
      <text x="${WIDTH / 2}" y="384" font-family="${FONT_SANS}" font-size="29" font-weight="600" fill="#d4d8e1" text-anchor="middle">
        ${data.subtitle}
      </text>

      <!-- Subtle bottom brand line -->
      <text x="${WIDTH / 2}" y="${HEIGHT - 38}" font-family="${FONT_SANS}" font-size="16" font-weight="700" fill="#6b7280" text-anchor="middle" letter-spacing="5">
        EVOLVY  •  7-DAY FREE TRIAL
      </text>
    </svg>
  `;

  // 3. Sleek Titanium Smartphone Frame
  const phoneFrameSvg = `
    <svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="phoneShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="28" stdDeviation="28" flood-color="#000000" flood-opacity="0.9"/>
          <feDropShadow dx="0" dy="6" stdDeviation="16" flood-color="#d7ff00" flood-opacity="0.18"/>
        </filter>
        <linearGradient id="chassisGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#343a42"/>
          <stop offset="50%" stop-color="#15181e"/>
          <stop offset="100%" stop-color="#2c323b"/>
        </linearGradient>
      </defs>

      <!-- Outer Titanium Chassis -->
      <rect x="${phoneX}" y="${phoneY}" width="${phoneW}" height="${phoneH}" rx="54" ry="54" fill="url(#chassisGrad)" stroke="#434b56" stroke-width="2.5" filter="url(#phoneShadow)" />

      <!-- Inner Black Screen Rim -->
      <rect x="${screenX - 2}" y="${screenY - 2}" width="${screenW + 4}" height="${screenH + 4}" rx="${screenRadius + 2}" ry="${screenRadius + 2}" fill="#000000"/>
    </svg>
  `;

  // 4. Minimal Dynamic Island Pill
  const dynamicIslandSvg = `
    <svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <rect x="${WIDTH / 2 - 58}" y="${screenY + 12}" width="116" height="24" rx="12" ry="12" fill="#000000"/>
      <circle cx="${WIDTH / 2 + 34}" cy="${screenY + 24}" r="4" fill="#181c24"/>
    </svg>
  `;

  await sharp(Buffer.from(backgroundSvg))
    .composite([
      { input: Buffer.from(phoneFrameSvg), left: 0, top: 0 },
      { input: resizedScreenshot, left: screenX, top: screenY },
      { input: Buffer.from(dynamicIslandSvg), left: 0, top: 0 },
    ])
    .png({ quality: 100 })
    .toFile(outputPath);

  console.log(`Generated US Poster: ${outputPath}`);
}

async function generateFeatureGraphic() {
  const outputPath = path.join(__dirname, '../play_store_assets/posters/00_feature_graphic_1024x500.png');
  const iconPath = path.join(__dirname, '../public/images/evolvy-icon.png');
  const workoutScreenPath = path.join(__dirname, '../play_store_assets/screenshots/02_active_workout_player.png');

  const FG_WIDTH = 1024;
  const FG_HEIGHT = 500;

  // Clean phone mockup on the right
  const miniScreenW = 290;
  const miniScreenH = 446;
  const miniRadius = 26;

  const resizedMiniScreen = await sharp(workoutScreenPath)
    .resize(miniScreenW, miniScreenH, { fit: 'fill' })
    .composite([
      {
        input: Buffer.from(`
          <svg width="${miniScreenW}" height="${miniScreenH}">
            <rect width="${miniScreenW}" height="${miniScreenH}" rx="${miniRadius}" fill="#ffffff"/>
          </svg>
        `),
        blend: 'dest-in',
      },
    ])
    .png()
    .toBuffer();

  const iconSize = 84;
  const iconMask = Buffer.from(`
    <svg width="${iconSize}" height="${iconSize}">
      <rect width="${iconSize}" height="${iconSize}" rx="20" fill="#ffffff"/>
    </svg>
  `);
  const resizedIcon = await sharp(iconPath)
    .resize(iconSize, iconSize)
    .composite([{ input: iconMask, blend: 'dest-in' }])
    .png()
    .toBuffer();

  const featureSvg = `
    <svg width="${FG_WIDTH}" height="${FG_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="fgBase" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#07080a"/>
          <stop offset="60%" stop-color="#0b0e13"/>
          <stop offset="100%" stop-color="#050608"/>
        </linearGradient>
        <!-- Glow positioned ONLY behind the phone on the right, keeping left text razor-sharp -->
        <radialGradient id="fgPhoneGlow" cx="80%" cy="52%" r="42%">
          <stop offset="0%" stop-color="#d7ff00" stop-opacity="0.22"/>
          <stop offset="60%" stop-color="#d7ff00" stop-opacity="0.05"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
        <pattern id="fgGrid" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="1" fill="#ffffff" fill-opacity="0.035"/>
        </pattern>
      </defs>

      <!-- Clean studio dark background -->
      <rect width="${FG_WIDTH}" height="${FG_HEIGHT}" fill="url(#fgBase)"/>
      <rect width="${FG_WIDTH}" height="${FG_HEIGHT}" fill="url(#fgGrid)"/>
      <rect width="${FG_WIDTH}" height="${FG_HEIGHT}" fill="url(#fgPhoneGlow)"/>

      <!-- Top Eyebrow Pill -->
      <g transform="translate(56, 46)">
        <rect x="0" y="0" width="248" height="32" rx="16" fill="#12151a" stroke="#d7ff00" stroke-width="1.3" stroke-opacity="0.55"/>
        <circle cx="18" cy="16" r="4" fill="#d7ff00"/>
        <text x="132" y="21" font-family="${FONT_SANS}" font-size="12" font-weight="700" fill="#d7ff00" text-anchor="middle" letter-spacing="2.2">
          AI STRENGTH TRACKER
        </text>
      </g>

      <!-- Brand Title next to App Icon -->
      <text x="158" y="152" font-family="${FONT_DISPLAY}" font-size="52" font-weight="900" fill="#ffffff" letter-spacing="2">
        EVOLVY
      </text>
      <text x="160" y="182" font-family="${FONT_SANS}" font-size="15" font-weight="700" fill="#d7ff00" letter-spacing="3.5">
        TRAIN  •  OVERLOAD  •  EVOLVE
      </text>

      <!-- Crisp 2-Line Value Prop -->
      <text x="56" y="250" font-family="${FONT_DISPLAY}" font-size="27" font-weight="900" fill="#ffffff">
        Lift Heavier. Recover Smarter.
      </text>
      <text x="56" y="284" font-family="${FONT_SANS}" font-size="18" font-weight="600" fill="#cbd5e1">
        Progressive overload logging, 24/7 AI Coach &amp; muscle readiness.
      </text>

      <!-- 3 Clean Feature Pills -->
      <g transform="translate(56, 330)">
        <rect x="0" y="0" width="142" height="36" rx="18" fill="#151921" stroke="#2a313d" stroke-width="1.2"/>
        <text x="71" y="23" font-family="${FONT_SANS}" font-size="13" font-weight="700" fill="#f1f5f9" text-anchor="middle">24/7 AI Coach</text>

        <rect x="154" y="0" width="160" height="36" rx="18" fill="#151921" stroke="#2a313d" stroke-width="1.2"/>
        <text x="234" y="23" font-family="${FONT_SANS}" font-size="13" font-weight="700" fill="#f1f5f9" text-anchor="middle">1RM &amp; RPE Logs</text>

        <rect x="326" y="0" width="166" height="36" rx="18" fill="#182112" stroke="#d7ff00" stroke-opacity="0.55" stroke-width="1.2"/>
        <text x="409" y="23" font-family="${FONT_SANS}" font-size="13" font-weight="700" fill="#d7ff00" text-anchor="middle">7-Day Free Trial</text>
      </g>

      <!-- Bottom Trust Line -->
      <text x="56" y="432" font-family="${FONT_SANS}" font-size="13" font-weight="700" fill="#6b7280" letter-spacing="2">
        AVAILABLE ON GOOGLE PLAY  •  START FREE TODAY
      </text>

      <!-- Right Phone Chassis -->
      <rect x="668" y="24" width="312" height="470" rx="36" fill="#161a21" stroke="#3c4452" stroke-width="2.5"/>
    </svg>
  `;

  await sharp(Buffer.from(featureSvg))
    .composite([
      { input: resizedIcon, left: 56, top: 106 },
      { input: resizedMiniScreen, left: 679, top: 35 },
    ])
    .png({ quality: 100 })
    .toFile(outputPath);

  console.log(`Generated US Feature Graphic: ${outputPath}`);
}

async function main() {
  console.log('Generating 5 US-Market Premium Store Posters (1080x1920)...');
  for (const data of POSTERS_DATA) {
    await generatePoster(data);
  }
  console.log('Generating US-Market Feature Graphic (1024x500)...');
  await generateFeatureGraphic();
  console.log('All US Play Store assets generated successfully!');
}

main().catch((err) => {
  console.error('Error generating posters:', err);
  process.exit(1);
});
