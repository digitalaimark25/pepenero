import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const CANDIDATES = [
  path.join(ROOT, "logo-raw.png"),
  path.join(ROOT, "public", "logo-raw.png"),
];

const sourcePath = CANDIDATES.find((candidate) => fs.existsSync(candidate));
if (!sourcePath) {
  console.error(
    "Could not find logo-raw.png in project root or public/logo-raw.png."
  );
  process.exit(1);
}

const outDir = path.join(ROOT, "public", "images");
fs.mkdirSync(outDir, { recursive: true });

// Thresholds for luminance-to-alpha matting so anti-aliased edges remain silky smooth
// while pure/near-white background pixels become 100% transparent.
const WHITE_CUTOFF = 242; // >= this luminance => fully transparent (alpha 0)
const DARK_CUTOFF = 55;   // <= this luminance => fully opaque (alpha 255)

const DARK_INK = { r: 22, g: 20, b: 18 };      // Rich deep charcoal/black (#161412)
const LIGHT_INK = { r: 245, g: 240, b: 230 };  // Warm parchment cream (#F5F0E6)

function computeAlpha(r, g, b, srcAlpha) {
  if (srcAlpha === 0) return 0;
  // Perceptual luminance (Rec. 709)
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  if (lum >= WHITE_CUTOFF) return 0;
  if (lum <= DARK_CUTOFF) return srcAlpha;
  // Smooth normalized ramp between DARK_CUTOFF and WHITE_CUTOFF
  const t = (WHITE_CUTOFF - lum) / (WHITE_CUTOFF - DARK_CUTOFF);
  const eased = Math.pow(Math.max(0, Math.min(1, t)), 1.08);
  return Math.round(eased * srcAlpha);
}

async function renderVariant(rawBuffer, width, height, channels, ink, outputPath) {
  const out = Buffer.alloc(width * height * 4);

  for (let i = 0, j = 0; i < rawBuffer.length; i += channels, j += 4) {
    const r = rawBuffer[i];
    const g = rawBuffer[i + 1];
    const b = rawBuffer[i + 2];
    const a = channels === 4 ? rawBuffer[i + 3] : 255;

    const alpha = computeAlpha(r, g, b, a);
    out[j] = ink.r;
    out[j + 1] = ink.g;
    out[j + 2] = ink.b;
    out[j + 3] = alpha;
  }

  // Trim excess transparent padding cleanly, then add a tiny 16px safety margin
  // so anti-aliased strokes never touch the image edge.
  await sharp(out, { raw: { width, height, channels: 4 } })
    .trim({ threshold: 1 })
    .extend({
      top: 16,
      bottom: 16,
      left: 16,
      right: 16,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9, palette: false })
    .toFile(outputPath);

  const meta = await sharp(outputPath).metadata();
  console.log(
    `Generated ${path.relative(ROOT, outputPath)} (${meta.width}x${meta.height}, ${meta.channels}ch)`
  );
}

async function main() {
  console.log(`Processing ${path.relative(ROOT, sourcePath)}...`);
  const { data, info } = await sharp(sourcePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  await renderVariant(
    data,
    info.width,
    info.height,
    info.channels,
    DARK_INK,
    path.join(outDir, "logo-dark.png")
  );
  await renderVariant(
    data,
    info.width,
    info.height,
    info.channels,
    LIGHT_INK,
    path.join(outDir, "logo-light.png")
  );
}

main().catch((err) => {
  console.error("Logo processing failed:", err);
  process.exit(1);
});
