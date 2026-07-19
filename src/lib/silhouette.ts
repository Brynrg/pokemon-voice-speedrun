/**
 * Dot-matrix image pipeline.
 *
 * One canvas pass per image *load* (result is cached by id+level, never
 * recomputed per frame). Every source - a real local PNG, or nothing at all
 * when the asset isn't present on disk - is rasterized to an offscreen
 * canvas and then quantized into the 4-shade DMG ramp, so real art and the
 * no-asset fallback both render through the exact same coherent treatment
 * instead of one being a styled box and the other a photo.
 *
 * Two output levels share this pipeline:
 *  - "dotmatrix" (difficulty 1): per-pixel luminance quantized into 4
 *    buckets and remapped to the ramp - a proper Game-Boy-camera-style
 *    photo, most shape/shading detail retained.
 *  - "silhouette" (difficulty 2): every visible pixel collapses to a single
 *    flat ramp shade - outline only, harder because no shading detail
 *    survives.
 */

export type DmgLevel = "dotmatrix" | "silhouette";

const PLACEHOLDER_SIZE = 96;

// Darkest -> lightest, i.e. exactly --dmg-1..--dmg-4 from globals.css.
const RAMP_HEX = ["#0f380f", "#306230", "#8bac0f", "#9bbc0f"] as const;

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

const RAMP_RGB = RAMP_HEX.map(hexToRgb);

function loadRealImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Deterministic PRNG seeded by Pokedex id, so every species gets a stable
 * but distinct placeholder silhouette instead of a generic empty box. */
function seededRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) {
    state += 2147483646;
  }
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

/** Draws a simple creature-like silhouette in grayscale so it can be fed
 * through the same luminance-quantize step used for real artwork. */
function drawPlaceholderCreature(context: CanvasRenderingContext2D, size: number, id: number): void {
  const rand = seededRandom(id * 7919 + 13);
  context.clearRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2 + size * 0.08;
  const bodyW = size * (0.4 + rand() * 0.16);
  const bodyH = size * (0.34 + rand() * 0.16);
  const headR = size * (0.16 + rand() * 0.08);

  context.fillStyle = "rgb(120,120,120)";
  context.beginPath();
  context.ellipse(cx, cy + headR * 0.5, bodyW / 2, bodyH / 2, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "rgb(175,175,175)";
  context.beginPath();
  context.arc(cx + (rand() - 0.5) * size * 0.08, cy - headR * 0.85, headR, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "rgb(70,70,70)";
  const earCount = 1 + Math.floor(rand() * 2);
  for (let i = 0; i < earCount; i += 1) {
    const ex = cx - headR * 0.6 + i * headR * 1.2 + (rand() - 0.5) * headR * 0.4;
    context.beginPath();
    context.moveTo(ex, cy - headR * 1.55);
    context.lineTo(ex - headR * 0.3, cy - headR * (2.1 + rand() * 0.5));
    context.lineTo(ex + headR * 0.3, cy - headR * 1.55);
    context.closePath();
    context.fill();
  }

  context.fillStyle = "rgb(210,210,210)";
  context.beginPath();
  context.arc(cx, cy - headR * 0.85, headR * 0.22, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "rgb(90,90,90)";
  const legW = bodyW * 0.16;
  const legH = size * 0.1;
  context.fillRect(cx - bodyW * 0.28, cy + bodyH * 0.4, legW, legH);
  context.fillRect(cx + bodyW * 0.28 - legW, cy + bodyH * 0.4, legW, legH);
}

async function rasterize(id: number, src: string): Promise<{ canvas: HTMLCanvasElement; context: CanvasRenderingContext2D }> {
  const image = await loadRealImage(src);

  const canvas = document.createElement("canvas");
  canvas.width = image ? image.naturalWidth || image.width : PLACEHOLDER_SIZE;
  canvas.height = image ? image.naturalHeight || image.height : PLACEHOLDER_SIZE;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("2D canvas context unavailable");
  }

  if (image) {
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
  } else {
    drawPlaceholderCreature(context, PLACEHOLDER_SIZE, id);
  }

  return { canvas, context };
}

function luminance(r: number, g: number, b: number): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function quantizeToDataUrl(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, level: DmgLevel): string {
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const flat = RAMP_RGB[0];

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) {
      continue;
    }

    if (level === "silhouette") {
      data[i] = flat[0];
      data[i + 1] = flat[1];
      data[i + 2] = flat[2];
      continue;
    }

    const bucket = Math.min(3, Math.floor((luminance(data[i], data[i + 1], data[i + 2]) / 256) * 4));
    const [r, g, b] = RAMP_RGB[bucket];
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }

  context.putImageData(imageData, 0, 0);
  return canvas.toDataURL("image/png");
}

async function getProcessedImage(id: number, src: string, level: DmgLevel, cache: Map<number, string>): Promise<string> {
  const cached = cache.get(id);
  if (cached) {
    return cached;
  }

  const { canvas, context } = await rasterize(id, src);
  const dataUrl = quantizeToDataUrl(canvas, context, level);
  cache.set(id, dataUrl);
  return dataUrl;
}

export async function getDotMatrixForId(id: number, src: string, cache: Map<number, string>): Promise<string> {
  return getProcessedImage(id, src, "dotmatrix", cache);
}

export async function getSilhouetteForId(id: number, src: string, cache: Map<number, string>): Promise<string> {
  return getProcessedImage(id, src, "silhouette", cache);
}
