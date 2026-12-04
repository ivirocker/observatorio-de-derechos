import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { crc32, deflateSync, inflateSync } from 'node:zlib';
import { brandRasters } from '../../config/brand-assets.ts';

const original = new URL('../../design/brand/original.jpg', import.meta.url);
const destination = new URL('../../public/brand/', import.meta.url);
const navy = '#042849';
const brightBlue = '#008abf';
const whiteBlue = '#f1f8ff';
const surface = '#fdfefa';
const viewBox = '90 92 1100 1100';
type Point = readonly [number, number];

function distanceToSegment([x, y]: Point, [ax, ay]: Point, [bx, by]: Point) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

function simplify(points: Point[]): Point[] {
  let maximum = 1.1;
  let split = 0;
  const start = points[0]!;
  const end = points.at(-1)!;
  for (let i = 1; i < points.length - 1; i += 1) {
    const distance = distanceToSegment(points[i]!, start, end);
    if (distance > maximum) [maximum, split] = [distance, i];
  }
  return split ? [...simplify(points.slice(0, split + 1)).slice(0, -1), ...simplify(points.slice(split))] : [start, end];
}

function smoothContour(points: Point[]): Point[] {
  return points.map((_, index) => {
    let x = 0;
    let y = 0;
    for (let offset = -5; offset <= 5; offset += 1) {
      const [px, py] = points[(index + offset + points.length) % points.length]!;
      const weight = 6 - Math.abs(offset);
      x += px * weight;
      y += py * weight;
    }
    return [Math.round(x / 3.6) / 10, Math.round(y / 3.6) / 10];
  });
}

function outline(mask: Uint8Array, width: number, height: number, tone: 1 | 2) {
  const stride = width + 1;
  const edges = new Map<number, number[]>();
  const add = (from: number, to: number) => {
    const adjacent = edges.get(from);
    if (adjacent) adjacent.push(to);
    else edges.set(from, [to]);
  };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x;
      if (mask[index] !== tone) continue;
      const top = y * stride + x;
      const bottom = top + stride;
      if (!y || mask[index - width] !== tone) add(top, top + 1);
      if (x + 1 === width || mask[index + 1] !== tone) add(top + 1, bottom + 1);
      if (y + 1 === height || mask[index + width] !== tone) add(bottom + 1, bottom);
      if (!x || mask[index - 1] !== tone) add(bottom, top);
    }
  }

  const contours: Point[][] = [];
  for (const start of edges.keys()) {
    let current = start;
    const points: Point[] = [];
    do {
      points.push([current % stride, Math.floor(current / stride)]);
      const adjacent = edges.get(current);
      const next = adjacent?.pop();
      if (next === undefined) throw new Error('El contorno de la marca no se cierra.');
      if (!adjacent?.length) edges.delete(current);
      current = next;
    } while (current !== start);

    const doubleArea = points.reduce((sum, [x, y], i) => {
      const [nextX, nextY] = points[(i + 1) % points.length]!;
      return sum + x * nextY - y * nextX;
    }, 0);
    // Elimina únicamente motas del mapa de píxeles, nunca agujeros de la balanza ni partes del símbolo.
    if (Math.abs(doubleArea) >= 48) {
      const smoothed = smoothContour(points);
      contours.push(simplify([...smoothed, smoothed[0]!]).slice(0, -1));
    }
  }
  return contours;
}

function pathFor(contours: Point[][]) {
  return contours.map((points) => 'M' + points.map(([x, y]) => x + ' ' + y).join('L') + 'Z').join('');
}

function compressPng(png: Buffer) {
  const imageData: Buffer[] = [];
  const afterData: Buffer[] = [];
  const beforeData: Buffer[] = [png.subarray(0, 8)];
  for (let offset = 8; offset < png.length;) {
    const length = png.readUInt32BE(offset);
    const end = offset + length + 12;
    const type = png.toString('ascii', offset + 4, offset + 8);
    if (type === 'IDAT') imageData.push(png.subarray(offset + 8, end - 4));
    else (imageData.length ? afterData : beforeData).push(png.subarray(offset, end));
    offset = end;
  }
  // Conserva los píxeles y filtros del navegador y vuelve a comprimir solo el flujo IDAT.
  const compressed = deflateSync(inflateSync(Buffer.concat(imageData)), { level: 9 });
  const header = Buffer.alloc(8);
  header.writeUInt32BE(compressed.length);
  header.write('IDAT', 4);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(compressed, crc32(header.subarray(4))));
  const optimized = Buffer.concat([...beforeData, header, compressed, checksum, ...afterData]);
  return optimized.length < png.length ? optimized : png;
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const source = await readFile(original);
  const { pixels, width, height } = await page.evaluate(async (url) => {
    const mark = new Image();
    mark.src = url;
    await mark.decode();
    const canvas = document.createElement('canvas');
    const width = canvas.width = mark.naturalWidth;
    const height = canvas.height = mark.naturalHeight;
    const context = canvas.getContext('2d')!;
    context.drawImage(mark, 0, 0);
    const { data } = context.getImageData(0, 0, width, height);
    const mask = new Uint8Array(width * height);
    for (let offset = 0; offset < data.length; offset += 4) {
      const r = data[offset]!;
      const g = data[offset + 1]!;
      const b = data[offset + 2]!;
      if (r < 150 && b - r > 36 && g - r > 9 && data[offset + 3]! > 127) {
        mask[offset / 4] = (255 - g) / (255 - r) < 0.64 ? 2 : 1;
      }
    }
    const chunks: string[] = [];
    for (let i = 0; i < mask.length; i += 16_384) chunks.push(String.fromCharCode(...mask.subarray(i, i + 16_384)));
    return { pixels: btoa(chunks.join('')), width, height };
  }, 'data:image/jpeg;base64,' + source.toString('base64'));
  if (width !== 1280 || height !== 1280) throw new Error('Dimensiones inesperadas en el original aprobado.');

  const mask = Buffer.from(pixels, 'base64');
  const main = outline(mask, width, height, 1);
  const accent = outline(mask, width, height, 2);
  if (main.length !== 6 || accent.length !== 5) throw new Error('El trazado no conserva los contornos aprobados.');
  const mainPath = pathFor(main);
  const accentPath = pathFor(accent);
  const makeSvg = (fill: string, style = '') =>
    '<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="1100" viewBox="' + viewBox + '">' + style +
    '<path fill="' + fill + '" fill-rule="evenodd" d="' + mainPath + '"/>' +
    '<path fill="' + brightBlue + '" fill-rule="evenodd" d="' + accentPath + '"/></svg>\n';
  const light = makeSvg(navy);
  const dark = makeSvg(whiteBlue);
  const favicon = makeSvg(navy, '<style>@media(prefers-color-scheme:dark){path:first-of-type{fill:' + whiteBlue + '}}</style>');

  await mkdir(destination, { recursive: true });
  for (const [file, contents] of [['logo-light.svg', light], ['logo-dark.svg', dark], ['favicon.svg', favicon]] as const) {
    await writeFile(new URL(file, destination), contents);
  }

  // El factor de escala de la máscara resulta de la distancia de la geometría al centro del SVG.
  const radius = Math.max(...[...main, ...accent].flatMap((polygon) =>
    polygon.map(([x, y]) => Math.hypot(x - 640, y - 642))));
  const maskableFit = 0.39 * 1100 / radius;
  const entries = brandRasters.map(({ name, width, height }) => ({
    name, width, height,
    markSize: name === 'social.png' ? 470 : width * (name.includes('maskable') ? maskableFit : width <= 48 ? 1 : 0.88),
  }));
  const raster = await page.evaluate(async ({ image, surface, entries }) => {
    const mark = new Image();
    mark.src = image;
    await mark.decode();
    return entries.map(({ name, width, height, markSize }) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d', { alpha: false })!;
      context.fillStyle = surface;
      context.fillRect(0, 0, width, height);
      context.drawImage(mark, (width - markSize) / 2, (height - markSize) / 2, markSize, markSize);
      return [name, canvas.toDataURL('image/png').split(',')[1]!] as const;
    });
  }, { image: 'data:image/svg+xml;base64,' + Buffer.from(light).toString('base64'), surface, entries });
  for (const [file, bytes] of raster) {
    await writeFile(new URL(file, destination), compressPng(Buffer.from(bytes, 'base64')));
  }
} finally {
  await browser.close();
}
