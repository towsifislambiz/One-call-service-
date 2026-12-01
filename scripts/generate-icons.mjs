import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

/**
 * Generates ultra-clean, borderless Android Adaptive Icons (no inset black frame),
 * legacy mipmap icons, splash screen, and PWA web icons.
 */

const ADAPTIVE_BG_SVG = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0EA5E9" />
      <stop offset="48%" stop-color="#0284C7" />
      <stop offset="100%" stop-color="#047857" />
    </linearGradient>
    <radialGradient id="topGlow" cx="25%" cy="20%" r="65%">
      <stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.45" />
      <stop offset="60%" stop-color="#38BDF8" stop-opacity="0.10" />
      <stop offset="100%" stop-color="#0284C7" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="bottomGlow" cx="85%" cy="85%" r="60%">
      <stop offset="0%" stop-color="#34D399" stop-opacity="0.35" />
      <stop offset="100%" stop-color="#047857" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bgGrad)" />
  <rect width="1024" height="1024" fill="url(#topGlow)" />
  <rect width="1024" height="1024" fill="url(#bottomGlow)" />
</svg>
`.trim();

// Clean centered emblem strictly within Android Adaptive Icon safe zone (center ~62% of 1024px)
const ADAPTIVE_FG_SVG = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="phoneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#F0F9FF" />
    </linearGradient>
    <linearGradient id="waveGrad1" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#6EE7B7" />
      <stop offset="100%" stop-color="#A7F3D0" />
    </linearGradient>
    <linearGradient id="waveGrad2" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#34D399" />
      <stop offset="100%" stop-color="#6EE7B7" />
    </linearGradient>
    <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#082F49" flood-opacity="0.22" />
    </filter>
  </defs>

  <!-- Subtle translucent circular glass halo behind emblem -->
  <circle cx="512" cy="512" r="278" fill="#FFFFFF" fill-opacity="0.11" />
  <circle cx="512" cy="512" r="278" fill="none" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="5" />

  <g filter="url(#softGlow)">
    <!-- Sculpted modern telephone handset (Material/iOS smooth geometry) -->
    <path
      d="M423 364 C409 349 385 349 369 363 L342 387 C321 406 314 436 325 463 C364 560 443 639 540 678 C567 689 597 682 616 661 L640 634 C654 618 654 594 639 580 L592 536 C579 524 558 524 545 537 L529 553 C524 558 516 559 510 556 C485 542 461 518 447 493 C444 487 445 479 450 474 L466 458 C479 445 479 424 467 411 Z"
      fill="url(#phoneGrad)"
    />

    <!-- Express Signal Waves (Top-Right) -->
    <path
      d="M542 440 A70 70 0 0 1 602 500"
      fill="none"
      stroke="url(#waveGrad1)"
      stroke-width="26"
      stroke-linecap="round"
    />
    <path
      d="M542 374 A136 136 0 0 1 668 500"
      fill="none"
      stroke="url(#waveGrad2)"
      stroke-width="26"
      stroke-linecap="round"
    />

    <!-- Crisp 4-point Service Sparkle Badge -->
    <path
      d="M666 322 L679 351 L708 364 L679 377 L666 406 L653 377 L624 364 L653 351 Z"
      fill="#FDE68A"
    />
  </g>
</svg>
`.trim();

// Rounded square web/legacy icon SVG (clean smooth squircle with ZERO outer shadow/black edge)
const WEB_LOGO_SVG = `
<svg width="512" height="512" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0EA5E9" />
      <stop offset="48%" stop-color="#0284C7" />
      <stop offset="100%" stop-color="#047857" />
    </linearGradient>
    <radialGradient id="topGlow" cx="25%" cy="20%" r="65%">
      <stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.45" />
      <stop offset="100%" stop-color="#0284C7" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="phoneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#F0F9FF" />
    </linearGradient>
    <linearGradient id="waveGrad1" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#6EE7B7" />
      <stop offset="100%" stop-color="#A7F3D0" />
    </linearGradient>
    <linearGradient id="waveGrad2" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#34D399" />
      <stop offset="100%" stop-color="#6EE7B7" />
    </linearGradient>
    <clipPath id="squircle">
      <rect width="1024" height="1024" rx="224" ry="224" />
    </clipPath>
  </defs>
  <g clip-path="url(#squircle)">
    <rect width="1024" height="1024" fill="url(#bgGrad)" />
    <rect width="1024" height="1024" fill="url(#topGlow)" />
    <circle cx="512" cy="512" r="320" fill="#FFFFFF" fill-opacity="0.11" />
    <circle cx="512" cy="512" r="320" fill="none" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="6" />
    <g transform="translate(512,512) scale(1.16) translate(-512,-512)">
      <path
        d="M423 364 C409 349 385 349 369 363 L342 387 C321 406 314 436 325 463 C364 560 443 639 540 678 C567 689 597 682 616 661 L640 634 C654 618 654 594 639 580 L592 536 C579 524 558 524 545 537 L529 553 C524 558 516 559 510 556 C485 542 461 518 447 493 C444 487 445 479 450 474 L466 458 C479 445 479 424 467 411 Z"
        fill="url(#phoneGrad)"
      />
      <path d="M542 440 A70 70 0 0 1 602 500" fill="none" stroke="url(#waveGrad1)" stroke-width="26" stroke-linecap="round" />
      <path d="M542 374 A136 136 0 0 1 668 500" fill="none" stroke="url(#waveGrad2)" stroke-width="26" stroke-linecap="round" />
      <path d="M666 322 L679 351 L708 364 L679 377 L666 406 L653 377 L624 364 L653 351 Z" fill="#FDE68A" />
    </g>
  </g>
</svg>
`.trim();

// Full square rounded mask helper for legacy mipmaps (pre-Android 8 launchers)
const LEGACY_MASK_SVG = (size, round = false) =>
  Buffer.from(
    `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${size}" height="${size}" rx="${round ? size / 2 : Math.round(size * 0.22)}" ry="${round ? size / 2 : Math.round(size * 0.22)}" fill="#ffffff"/>
    </svg>`
  );

const MIPMAP_DENSITIES = [
  { folder: 'mipmap-ldpi', adaptive: 81, launcher: 36 },
  { folder: 'mipmap-mdpi', adaptive: 108, launcher: 48 },
  { folder: 'mipmap-hdpi', adaptive: 162, launcher: 72 },
  { folder: 'mipmap-xhdpi', adaptive: 216, launcher: 96 },
  { folder: 'mipmap-xxhdpi', adaptive: 324, launcher: 144 },
  { folder: 'mipmap-xxxhdpi', adaptive: 432, launcher: 192 },
];

async function main() {
  const bgMaster = await sharp(Buffer.from(ADAPTIVE_BG_SVG)).png().toBuffer();
  const fgMaster = await sharp(Buffer.from(ADAPTIVE_FG_SVG)).png().toBuffer();

  // Full 1024x1024 flat composite (no rounded corner cut so adaptive crop scales cleanly)
  const fullComposite = await sharp(bgMaster)
    .composite([{ input: fgMaster, blend: 'over' }])
    .png()
    .toBuffer();

  // Save crisp web assets & brand logo
  fs.writeFileSync(path.resolve('public/assets/logo.svg'), WEB_LOGO_SVG, 'utf8');
  await sharp(Buffer.from(WEB_LOGO_SVG)).resize(1024, 1024).png().toFile('assets/logo.png');
  await sharp(Buffer.from(WEB_LOGO_SVG)).resize(512, 512).png().toFile('public/assets/icon-512.png');
  await sharp(Buffer.from(WEB_LOGO_SVG)).resize(192, 192).png().toFile('public/assets/icon-192.png');

  // Generate clean Android adaptive + legacy mipmap icons for all densities
  const resDir = path.resolve('android/app/src/main/res');
  for (const d of MIPMAP_DENSITIES) {
    const outDir = path.join(resDir, d.folder);
    fs.mkdirSync(outDir, { recursive: true });

    await sharp(bgMaster).resize(d.adaptive, d.adaptive).png().toFile(path.join(outDir, 'ic_launcher_background.png'));
    await sharp(fgMaster).resize(d.adaptive, d.adaptive).png().toFile(path.join(outDir, 'ic_launcher_foreground.png'));

    // For legacy launcher icons: zoom center 1.15x so emblem fills icon cleanly with zero borders
    const cropped = await sharp(fullComposite)
      .extract({ left: 112, top: 112, width: 800, height: 800 })
      .resize(d.launcher, d.launcher)
      .png()
      .toBuffer();

    await sharp(cropped)
      .composite([{ input: LEGACY_MASK_SVG(d.launcher, false), blend: 'dest-in' }])
      .png()
      .toFile(path.join(outDir, 'ic_launcher.png'));

    await sharp(cropped)
      .composite([{ input: LEGACY_MASK_SVG(d.launcher, true), blend: 'dest-in' }])
      .png()
      .toFile(path.join(outDir, 'ic_launcher_round.png'));
  }

  // Generate clean matching splash screen (2732x2732) centered icon on sleek dark gradient
  const splashBg = `
    <svg width="2732" height="2732" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sp" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#020617" />
          <stop offset="50%" stop-color="#0C4A6E" />
          <stop offset="100%" stop-color="#020617" />
        </linearGradient>
      </defs>
      <rect width="2732" height="2732" fill="url(#sp)" />
    </svg>
  `.trim();
  const splashIcon = await sharp(Buffer.from(WEB_LOGO_SVG)).resize(480, 480).png().toBuffer();
  await sharp(Buffer.from(splashBg))
    .composite([{ input: splashIcon, gravity: 'center' }])
    .png()
    .toFile('assets/splash.png');

  console.log('Generated all clean borderless Android & Web launcher icons successfully!');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
