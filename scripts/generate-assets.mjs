import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'client', 'public', 'assets');

await fs.mkdir(outDir, { recursive: true });

function mulberry32(seed) {
  let a = seed;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

async function makePaperTexture() {
  const size = 512;
  const data = Buffer.alloc(size * size * 3);
  const random = mulberry32(0xc0ffee);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const noise = (random() - 0.5) * 13;
      const wave = Math.sin(x * 0.08 + y * 0.05) * 2 + Math.sin(x * 0.21 - y * 0.13) * 1.2;
      const blot = Math.sin(x * 0.013) * Math.cos(y * 0.017) * 3;
      const vx = x / size - 0.5;
      const vy = y / size - 0.5;
      const vignette = -(vx * vx + vy * vy) * 12;
      const delta = noise + wave + blot + vignette;

      const index = (y * size + x) * 3;
      data[index] = clamp(244 + delta);
      data[index + 1] = clamp(233 + delta);
      data[index + 2] = clamp(208 + delta);
    }
  }

  for (let i = 0; i < 700; i += 1) {
    const originX = Math.floor(random() * size);
    const originY = Math.floor(random() * size);
    const length = 2 + Math.floor(random() * 12);
    const direction = random() < 0.5 ? 1 : -1;
    const dark = random() < 0.7;

    for (let j = 0; j < length; j += 1) {
      const x = (originX + j * direction + size) % size;
      const y = originY;
      const index = (y * size + x) * 3;
      const amount = dark ? -7 : 5;
      data[index] = clamp(data[index] + amount);
      data[index + 1] = clamp(data[index + 1] + amount);
      data[index + 2] = clamp(data[index + 2] + amount);
    }
  }

  for (let i = 0; i < 14; i += 1) {
    const centerX = random() * size;
    const centerY = random() * size;
    const radius = 10 + random() * 55;
    const strength = 2 + random() * 4;

    for (let y = Math.max(0, Math.floor(centerY - radius)); y < Math.min(size, Math.ceil(centerY + radius)); y += 1) {
      for (let x = Math.max(0, Math.floor(centerX - radius)); x < Math.min(size, Math.ceil(centerX + radius)); x += 1) {
        const distance = Math.hypot(x - centerX, y - centerY);
        if (distance > radius) continue;
        const falloff = 1 - distance / radius;
        const index = (y * size + x) * 3;
        data[index] = clamp(data[index] - strength * falloff);
        data[index + 1] = clamp(data[index + 1] - strength * falloff);
        data[index + 2] = clamp(data[index + 2] - strength * falloff);
      }
    }
  }

  const target = path.join(outDir, 'paper-texture.jpg');
  await sharp(data, { raw: { width: size, height: size, channels: 3 } })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(target);

  return target;
}

function cornerMotif(transform) {
  return `<g transform="${transform}" fill="none" stroke="#B8923A" stroke-width="2" opacity="0.92">
    <path d="M70 190V110c0-22 18-40 40-40h80"/>
    <path d="M92 200v-78c0-16 12-28 28-28h78" opacity="0.55"/>
    <path d="M116 116c18 0 30 12 30 30"/>
    <path d="M140 140c12 0 20 8 20 20"/>
    <circle cx="104" cy="104" r="3" fill="#B8923A" stroke="none"/>
  </g>`;
}

function makeCoverSvg() {
  const width = 900;
  const height = 1260;
  const cx = width / 2;
  const cy = height / 2;

  let rays = '';
  for (let i = 0; i < 24; i += 1) {
    const angle = (i * Math.PI * 2) / 24;
    const x1 = Math.cos(angle) * 176;
    const y1 = Math.sin(angle) * 176;
    const x2 = Math.cos(angle) * 192;
    const y2 = Math.sin(angle) * 192;
    rays += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="leather" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7A4F2B"/>
      <stop offset="0.45" stop-color="#55361D"/>
      <stop offset="1" stop-color="#34200F"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="40%" r="72%">
      <stop offset="0" stop-color="#A06A34" stop-opacity="0.32"/>
      <stop offset="0.65" stop-color="#4A2E18" stop-opacity="0.08"/>
      <stop offset="1" stop-color="#160D08" stop-opacity="0.62"/>
    </radialGradient>
    <pattern id="grain" width="7" height="7" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="2" r="0.7" fill="#F4E9D0" opacity="0.05"/>
      <circle cx="5" cy="4" r="0.5" fill="#160D08" opacity="0.09"/>
      <circle cx="3" cy="6" r="0.4" fill="#F4E9D0" opacity="0.04"/>
    </pattern>
  </defs>

  <rect width="${width}" height="${height}" fill="url(#leather)"/>
  <rect width="${width}" height="${height}" fill="url(#glow)"/>
  <rect width="${width}" height="${height}" fill="url(#grain)"/>

  <rect x="40" y="40" width="${width - 80}" height="${height - 80}" fill="none" stroke="#B8923A" stroke-width="3"/>
  <rect x="60" y="60" width="${width - 120}" height="${height - 120}" fill="none" stroke="#B8923A" stroke-width="1" opacity="0.6"/>
  <rect x="74" y="74" width="${width - 148}" height="${height - 148}" fill="none" stroke="#D8BE7E" stroke-width="0.8" opacity="0.35"/>

  ${cornerMotif('translate(0 0)')}
  ${cornerMotif(`translate(${width} 0) scale(-1 1)`)}
  ${cornerMotif(`translate(0 ${height}) scale(1 -1)`)}
  ${cornerMotif(`translate(${width} ${height}) scale(-1 -1)`)}

  <g transform="translate(${cx} ${cy})">
    <circle r="170" fill="none" stroke="#B8923A" stroke-width="2" opacity="0.9"/>
    <circle r="156" fill="none" stroke="#B8923A" stroke-width="1" opacity="0.55" stroke-dasharray="3 7"/>
    <g stroke="#B8923A" stroke-width="1.2" opacity="0.5">${rays}</g>

    <path d="M-104 24c34-18 66-18 96 4 30-22 62-22 96-4v70c-34-18-66-18-96 4-30-22-62-22-96-4z" fill="none" stroke="#D8BE7E" stroke-width="2.5"/>
    <path d="M-8 28v70M8 28v70" stroke="#D8BE7E" stroke-width="1.8"/>

    <path d="M74-108c-6 34-22 62-48 84-12 10-24 16-36 20 8-26 12-48 12-68 0-20 8-40 22-60 18 6 34 14 50 24Z" fill="none" stroke="#D8BE7E" stroke-width="2.4"/>
    <path d="M74-108C50-70 30-38 14-12" fill="none" stroke="#D8BE7E" stroke-width="2"/>
    <path d="M52-82l-18-6M44-68l-20-4M36-54l-20-2M28-40l-18 2M60-95l-14-10" fill="none" stroke="#D8BE7E" stroke-width="1.2" opacity="0.8"/>

    <path d="M-58-150l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#B8923A" opacity="0.75"/>
    <path d="M58-150l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#B8923A" opacity="0.75"/>
    <path d="M0-178l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#D8BE7E" opacity="0.6"/>
  </g>

  <path d="M${cx} 160l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#B8923A" opacity="0.8"/>
  <path d="M${cx} ${height - 160}l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#B8923A" opacity="0.8"/>
</svg>`;
}

function makeOgSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FBF3E3"/>
      <stop offset="1" stop-color="#E7D6B4"/>
    </linearGradient>
    <linearGradient id="leather" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7A4F2B"/>
      <stop offset="1" stop-color="#34200F"/>
    </linearGradient>
    <radialGradient id="vignette" cx="50%" cy="45%" r="75%">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="1" stop-color="#6B4423" stop-opacity="0.18"/>
    </radialGradient>
    <pattern id="dots" width="9" height="9" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="0.55" fill="#6B4423" opacity="0.16"/>
      <circle cx="5" cy="6" r="0.4" fill="#B8923A" opacity="0.12"/>
    </pattern>
  </defs>

  <rect width="1200" height="630" fill="url(#paper)"/>
  <rect width="1200" height="630" fill="url(#dots)"/>
  <rect width="1200" height="630" fill="url(#vignette)"/>
  <rect x="0" y="0" width="1200" height="10" fill="#6B4423"/>
  <rect x="0" y="620" width="1200" height="10" fill="#6B4423"/>
  <rect x="28" y="28" width="1144" height="574" fill="none" stroke="#B8923A" stroke-width="2"/>
  <rect x="40" y="40" width="1120" height="550" fill="none" stroke="#B8923A" stroke-width="0.8" opacity="0.55"/>

  <text x="84" y="128" font-family="'Courier New', monospace" font-size="18" letter-spacing="6" fill="#6B5A45">ARCHIVO DE MEDIOS · VOL. I</text>
  <text x="80" y="268" font-family="Georgia, 'Times New Roman', serif" font-size="72" letter-spacing="0.5" fill="#3B2A1A">EL DESCARGADOR</text>
  <rect x="84" y="300" width="520" height="2" fill="#B8923A"/>
  <text x="84" y="372" font-family="Georgia, 'Times New Roman', serif" font-size="31" fill="#6B5A45">Audio y video de YouTube,</text>
  <text x="84" y="416" font-family="Georgia, 'Times New Roman', serif" font-size="31" fill="#6B5A45">guardados como en un libro antiguo.</text>
  <text x="84" y="528" font-family="'Courier New', monospace" font-size="18" letter-spacing="3" fill="#8B2E2E">MP3 · MP4 · SIN CUENTAS · SIN ANUNCIOS</text>

  <g transform="translate(872 132) rotate(-6 120 180)">
    <rect width="240" height="360" rx="3" fill="url(#leather)" stroke="#B8923A" stroke-width="3"/>
    <rect x="18" y="18" width="204" height="324" fill="none" stroke="#B8923A" stroke-width="1" opacity="0.7"/>
    <circle cx="120" cy="150" r="58" fill="none" stroke="#D8BE7E" stroke-width="1.8"/>
    <path d="M86 160c14-8 26-8 34 0 8-8 20-8 34 0v28c-14-8-26-8-34 0-8-8-20-8-34 0z" fill="none" stroke="#D8BE7E" stroke-width="2"/>
    <path d="M120 120v68" stroke="#D8BE7E" stroke-width="1.4"/>
    <path d="M120 78l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#D8BE7E" opacity="0.8"/>
  </g>

  <g transform="translate(1050 490)">
    <circle r="62" fill="#8B2E2E" stroke="#6E2222" stroke-width="3"/>
    <circle r="50" fill="none" stroke="#D8BE7E" stroke-width="1.4" stroke-dasharray="2 5" opacity="0.7"/>
    <text x="0" y="12" text-anchor="middle" font-family="'Courier New', monospace" font-size="30" fill="#F4E9D0">D</text>
  </g>
</svg>`;
}

function makeFaviconSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="leather" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7A4F2B"/>
      <stop offset="1" stop-color="#34200F"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="12" fill="url(#leather)"/>
  <rect x="4" y="4" width="56" height="56" rx="9" fill="none" stroke="#B8923A" stroke-width="1.5" opacity="0.85"/>
  <path d="M14 20c6-3 12-3 18 0 6-3 12-3 18 0v26c-6-3-12-3-18 0-6-3-12-3-18 0z" fill="none" stroke="#D8BE7E" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M32 20v26" stroke="#D8BE7E" stroke-width="1.6"/>
  <path d="M32 11l2.4 6.2 6.2 2.4-6.2 2.4L32 28.2l-2.4-6.2-6.2-2.4 6.2-2.4z" fill="#B8923A" opacity="0.9"/>
</svg>`;
}

function makePortraitSvg() {
  let hatching = '';
  for (let i = -600; i < 600; i += 14) {
    hatching += `<line x1="${i}" y1="0" x2="${i + 600}" y2="600"/>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
  <defs>
    <clipPath id="circle"><circle cx="300" cy="300" r="270"/></clipPath>
    <radialGradient id="bg" cx="40%" cy="30%" r="80%">
      <stop offset="0" stop-color="#FBF3E3"/>
      <stop offset="1" stop-color="#D9C39A"/>
    </radialGradient>
    <linearGradient id="coat" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4A2E18"/>
      <stop offset="1" stop-color="#2A1B12"/>
    </linearGradient>
  </defs>

  <circle cx="300" cy="300" r="288" fill="#F4E9D0"/>
  <g clip-path="url(#circle)">
    <rect width="600" height="600" fill="url(#bg)"/>
    <g stroke="#8A6A45" stroke-width="1" opacity="0.14">${hatching}</g>

    <path d="M84 600c4-126 84-190 216-190s212 64 216 190z" fill="url(#coat)"/>
    <path d="M236 420c0-66 24-108 64-108s64 42 64 108c0 52-126 52-128 0z" fill="#6B4423"/>
    <path d="M238 350c-12-46 8-104 62-104s74 58 62 104c-8-54-116-54-124 0z" fill="#4A2E18"/>

    <path d="M292 352h16l8 44-16 12-16-12z" fill="#6B4423"/>
    <path d="M246 318c0-46 24-78 54-78s54 32 54 78c0 42-24 74-54 74s-54-32-54-74z" fill="#4A2E18"/>
    <path d="M252 322c8-38 28-60 48-60s40 22 48 60c-8-18-24-30-48-30s-40 12-48 30z" fill="#6B4423"/>

    <circle cx="278" cy="330" r="23" fill="none" stroke="#B8923A" stroke-width="4"/>
    <circle cx="322" cy="330" r="23" fill="none" stroke="#B8923A" stroke-width="4"/>
    <path d="M301 330h-2M255 326l-18-8M345 326l18-8" stroke="#B8923A" stroke-width="4" fill="none"/>
    <path d="M288 372c8 6 16 6 24 0" stroke="#B8923A" stroke-width="3" fill="none" stroke-linecap="round"/>

    <path d="M196 326c-6-78 42-136 104-136s110 58 104 136" fill="none" stroke="#6B4423" stroke-width="20" stroke-linecap="round"/>
    <rect x="178" y="300" width="38" height="82" rx="18" fill="#6B4423"/>
    <rect x="384" y="300" width="38" height="82" rx="18" fill="#6B4423"/>
    <rect x="184" y="312" width="26" height="58" rx="13" fill="#8A5A30"/>
    <rect x="390" y="312" width="26" height="58" rx="13" fill="#8A5A30"/>

    <path d="M154 300c0-62 32-112 76-136-28 34-42 72-42 118 0 56 22 100 62 132-56-18-96-60-96-114z" fill="#3A2414" opacity="0.65"/>
    <path d="M446 300c0-62-32-112-76-136 28 34 42 72 42 118 0 56-22 100-62 132 56-18 96-60 96-114z" fill="#3A2414" opacity="0.65"/>
  </g>

  <circle cx="300" cy="300" r="270" fill="none" stroke="#B8923A" stroke-width="3"/>
  <circle cx="300" cy="300" r="282" fill="none" stroke="#6B4423" stroke-width="1" opacity="0.55"/>
  <path d="M300 18l7 20 20 7-20 7-7 20-7-20-20-7 20-7z" fill="#B8923A" opacity="0.85"/>
  <path d="M300 582l7-20 20-7-20-7-7-20-7 20-20 7 20 7z" fill="#B8923A" opacity="0.85"/>
</svg>`;
}

function makeSealSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <defs>
    <radialGradient id="wax" cx="35%" cy="28%" r="75%">
      <stop offset="0" stop-color="#B4463F"/>
      <stop offset="0.55" stop-color="#8B2E2E"/>
      <stop offset="1" stop-color="#5E1C1C"/>
    </radialGradient>
    <filter id="rough" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="3" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="6" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>
  <g filter="url(#rough)">
    <circle cx="100" cy="100" r="78" fill="url(#wax)"/>
    <circle cx="100" cy="100" r="64" fill="none" stroke="#D8BE7E" stroke-width="1.5" stroke-dasharray="2 5" opacity="0.7"/>
    <path d="M100 44l6 16 16 6-16 6-6 16-6-16-16-6 16-6z" fill="#D8BE7E" opacity="0.75"/>
    <text x="100" y="118" text-anchor="middle" font-family="'Special Elite', 'Courier New', monospace" font-size="36" fill="#F4E9D0">D</text>
  </g>
</svg>`;
}

function makeFleuronSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40" viewBox="0 0 160 40">
  <g fill="none" stroke="#B8923A" stroke-width="1.6" stroke-linecap="round">
    <path d="M4 20h42c8 0 12-10 20-10s12 10 20 10 12-10 20-10 12 10 20 10h30"/>
    <path d="M80 8c4 7 9 10 16 12-7 2-12 5-16 12-4-7-9-10-16-12 7-2 12-5 16-12z" fill="#B8923A" stroke="none"/>
    <path d="M28 20c8-8 14-8 20 0-6 8-12 8-20 0z"/>
    <path d="M112 20c8-8 14-8 20 0-6 8-12 8-20 0z"/>
  </g>
</svg>`;
}

function makeCornerSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <g fill="none" stroke="#B8923A" stroke-width="1.6" stroke-linecap="round">
    <path d="M8 88V32C8 18.7 18.7 8 32 8h56"/>
    <path d="M20 88V38c0-9.9 8.1-18 18-18h50" opacity="0.55"/>
    <path d="M38 38c12 0 20 8 20 20"/>
    <path d="M50 50c7 0 12 5 12 12"/>
    <circle cx="26" cy="26" r="2.4" fill="#B8923A" stroke="none"/>
  </g>
</svg>`;
}

async function writeAndRender(name, svg, width, height, options = {}) {
  const svgPath = path.join(outDir, `${name}.svg`);
  await fs.writeFile(svgPath, svg, 'utf8');

  if (options.png === false) return svgPath;

  const pngPath = path.join(outDir, `${name}.png`);
  await sharp(Buffer.from(svg))
    .resize(width, height, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(pngPath);

  return pngPath;
}

const paper = await makePaperTexture();

const coverSvg = makeCoverSvg();
await fs.writeFile(path.join(outDir, 'cover.svg'), coverSvg, 'utf8');
await sharp(Buffer.from(coverSvg)).png({ compressionLevel: 9 }).toFile(path.join(outDir, 'cover.png'));

const ogSvg = makeOgSvg();
await fs.writeFile(path.join(outDir, 'og-image.svg'), ogSvg, 'utf8');
await sharp(Buffer.from(ogSvg)).png({ compressionLevel: 9 }).toFile(path.join(outDir, 'og-image.png'));

const faviconSvg = makeFaviconSvg();
await fs.writeFile(path.join(outDir, 'favicon.svg'), faviconSvg, 'utf8');
await sharp(Buffer.from(faviconSvg)).resize(64, 64).png().toFile(path.join(outDir, 'favicon.png'));
await sharp(Buffer.from(faviconSvg)).resize(180, 180).png().toFile(path.join(outDir, 'favicon-180.png'));

const portraitSvg = makePortraitSvg();
await fs.writeFile(path.join(outDir, 'portrait.svg'), portraitSvg, 'utf8');
await sharp(Buffer.from(portraitSvg)).png({ compressionLevel: 9 }).toFile(path.join(outDir, 'portrait.png'));

await fs.writeFile(path.join(outDir, 'wax-seal.svg'), makeSealSvg(), 'utf8');
await fs.writeFile(path.join(outDir, 'ornament-fleuron.svg'), makeFleuronSvg(), 'utf8');
await fs.writeFile(path.join(outDir, 'ornament-corner.svg'), makeCornerSvg(), 'utf8');

const generated = await fs.readdir(outDir);
console.log(`Assets generados en ${outDir}`);
for (const file of generated.sort()) {
  const stat = await fs.stat(path.join(outDir, file));
  console.log(`- ${file} (${Math.round(stat.size / 1024)} KB)`);
}
console.log(`- ${path.basename(paper)} listo`);
