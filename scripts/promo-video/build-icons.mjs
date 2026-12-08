// Sinh assets/icons.js từ lucide-react (đã có trong node_modules) — chạy: node build-icons.mjs
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const NAMES = [
  'map-pin', 'star', 'phone', 'navigation', 'bookmark', 'share-2', 'link', 'sparkles', 'wand-sparkles',
  'circle-check', 'palette', 'type', 'image', 'languages', 'globe', 'qr-code', 'scan-line', 'calendar-days',
  'bell', 'bed-double', 'users', 'coffee', 'cup-soda', 'cake-slice', 'ice-cream-cone', 'soup', 'rocket',
  'shield-check', 'search', 'chart-column', 'smartphone', 'mouse-pointer-2', 'zap', 'heart', 'lock', 'eye',
  'trending-up', 'store', 'croissant', 'utensils-crossed', 'layout-template', 'pencil', 'printer', 'refresh-cw',
  'party-popper', 'monitor-smartphone', 'message-circle', 'chevron-right', 'chevron-left', 'plus', 'check',
  'leaf', 'dumbbell', 'flower-2', 'house', 'stethoscope', 'save', 'upload', 'hand-heart', 'clock',
];

const require = createRequire(import.meta.url);
const iconsDir = join(dirname(require.resolve('lucide-react/package.json', { paths: [join(process.cwd(), '../..')] })), 'dist/esm/icons');
const out = {};
for (const name of NAMES) {
  const mod = await import(pathToFileURL(join(iconsDir, `${name}.js`)).href);
  out[name] = mod.__iconNode
    .map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).filter(([k]) => k !== 'key').map(([k, v]) => `${k}="${v}"`).join(' ')}/>`)
    .join('');
}
writeFileSync('assets/icons.js', `// Sinh tự động bởi build-icons.mjs từ lucide-react (ISC license)\nwindow.ICONS = ${JSON.stringify(out, null, 0)};\n`);
console.log('icons:', Object.keys(out).length);
