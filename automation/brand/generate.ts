import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { crc32, deflateSync, inflateSync } from 'node:zlib';
import { brandRasters } from '../../config/brand-assets.ts';
import { brandArtwork, brandNavy, parliamentaryMark } from '../../config/brand-mark.ts';

const destination = new URL('../../public/brand/', import.meta.url);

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
  await mkdir(destination, { recursive: true });
  for (const [file, contents] of Object.entries(brandArtwork)) {
    await writeFile(new URL(file, destination), contents);
  }

  const entries = brandRasters.map(({ name, width, height }) => ({
    name, width, height,
    // El sistema puede recortar la tesela. El margen adicional se aplica solo al símbolo.
    fullBleed: name === 'icon-maskable-512.png' || name === 'icon-180.png',
    markSize: name === 'social.png' ? 470 : width,
    glyphScale: ['icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'].includes(name) ? 0.78 : 1,
  }));
  const raster = await page.evaluate(async ({ tile, glyph, navy, entries, background }) => {
    const loadMark = async (url: string) => {
      const mark = new Image();
      mark.src = url;
      await mark.decode();
      return mark;
    };
    const [regular, fullBleedMark, regularBackground] = await Promise.all([loadMark(tile), loadMark(glyph), loadMark(background)]);
    return entries.map(({ name, width, height, fullBleed, markSize, glyphScale }) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d')!;
      if (fullBleed || name === 'social.png') {
        context.fillStyle = fullBleed ? navy : '#fdfefa';
        context.fillRect(0, 0, width, height);
      }
      if (!fullBleed) {
        const background = glyphScale !== 1 ? regularBackground : regular;
        context.drawImage(background, (width - markSize) / 2, (height - markSize) / 2, markSize, markSize);
      }
      if (fullBleed || glyphScale !== 1) {
        const glyphSize = markSize * glyphScale;
        context.drawImage(fullBleedMark, (width - glyphSize) / 2, (height - glyphSize) / 2, glyphSize, glyphSize);
      }
      return [name, canvas.toDataURL('image/png').split(',')[1]!] as const;
    });
  }, {
    tile: 'data:image/svg+xml;base64,' + Buffer.from(brandArtwork['favicon.svg']).toString('base64'),
    glyph: 'data:image/svg+xml;base64,' + Buffer.from(parliamentaryMark('app', 'glyph')).toString('base64'),
    background: 'data:image/svg+xml;base64,' + Buffer.from(parliamentaryMark('app', 'tile')).toString('base64'),
    navy: brandNavy,
    entries,
  });
  for (const [file, bytes] of raster) {
    await writeFile(new URL(file, destination), compressPng(Buffer.from(bytes, 'base64')));
  }
} finally {
  await browser.close();
}
