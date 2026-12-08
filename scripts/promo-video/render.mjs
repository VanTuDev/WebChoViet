// Render video giới thiệu từ index.html — tua từng khung hình qua window.seek(t), chụp bằng
// Edge/Chrome headless (CDP) rồi ghép MP4 bằng ffmpeg.
//
//   node render.mjs stills <outDir> 1.5 7 12.3 ...   → chụp ảnh tĩnh tại các mốc giây (kiểm tra bố cục)
//   node render.mjs video  <out.mp4> [fps=30]         → render bản gốc chất lượng cao (có nhạc)
//
// ffmpeg: lấy từ biến FFMPEG, hoặc `ffmpeg` trên PATH, hoặc gói pip imageio-ffmpeg.
import { launch } from './cdp.mjs';
import { spawn, execSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [, , mode, outArg, ...rest] = process.argv;
if (!mode || !outArg) {
  console.log('Dùng: node render.mjs stills <outDir> <t1> <t2> ...  |  node render.mjs video <out.mp4> [fps]');
  process.exit(1);
}

function findFfmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  try { execSync('ffmpeg -version', { stdio: 'ignore' }); return 'ffmpeg'; } catch { /* không có trên PATH */ }
  return execSync('python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"').toString().trim();
}

const b = await launch({ width: 1920, height: 1080, port: 9355 });
await b.goto(pathToFileURL(join(here, 'index.html')).href + '?render=1');
await b.evaluate('window.__ready');
const DURATION = await b.evaluate('DURATION');

const grab = async (t, format = 'jpeg') => {
  await b.evaluate(`seek(${t})`);
  const r = await b.send('Page.captureScreenshot', format === 'png' ? { format: 'png' } : { format: 'jpeg', quality: 95 });
  return Buffer.from(r.data, 'base64');
};

if (mode === 'stills') {
  mkdirSync(outArg, { recursive: true });
  for (const t of rest.map(Number)) {
    writeFileSync(join(outArg, `t${t.toFixed(2).padStart(6, '0')}.jpg`), await grab(t));
    console.log('still', t);
  }
} else if (mode === 'video') {
  const fps = Number(rest[0] || 30);
  const total = Math.round(DURATION * fps);
  const ff = spawn(findFfmpeg(), [
    '-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-i', join(here, 'assets/music.wav'),
    // khung JPEG là full-range BT.601 → chuyển về TV-range BT.709 chuẩn cho trình duyệt/điện thoại
    '-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart',
    resolve(outArg),
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const started = Date.now();
  for (let i = 0; i < total; i++) {
    const buf = await grab(i / fps);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % fps === 0) {
      const el = (Date.now() - started) / 1000;
      process.stdout.write(`\r${(i / fps).toFixed(0)}s / ${DURATION}s  (${el.toFixed(0)}s, ~${(el / (i + 1) * (total - i - 1)).toFixed(0)}s còn lại)   `);
    }
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log('\nXong:', resolve(outArg));
}
b.close();
