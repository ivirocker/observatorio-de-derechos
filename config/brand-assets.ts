export const brandVectors = ['logo-light.svg', 'logo-dark.svg', 'favicon.svg'];
export const brandIconSizes = [16, 32, 48, 180, 192, 512, 1024];
export const brandRasters = [
  ...brandIconSizes.map((size) => ({ name: `icon-${size}.png`, width: size, height: size })),
  { name: 'icon-maskable-512.png', width: 512, height: 512 },
  { name: 'social.png', width: 1200, height: 630 },
];
export const brandFiles = [...brandVectors, ...brandRasters.map(({ name }) => name)];
export const installIcons = [
  { src: 'brand/icon-192.png', sizes: '192x192', purpose: 'any' },
  { src: 'brand/icon-512.png', sizes: '512x512', purpose: 'any' },
  { src: 'brand/icon-maskable-512.png', sizes: '512x512', purpose: 'maskable' },
];
