import { createRequire } from 'node:module';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { compilar } from './compilar.mjs';

const pasta = dirname(fileURLToPath(import.meta.url));
const [
  nome = 'politica-brasil-3d.mp4',
  iniStr = '0',
  fimStr = '1800',
  fpsStr = '60',
  amostrasStr = '1',
] = process.argv.slice(2);

const inicio = Number(iniStr);
const fim = Number(fimStr);
const FPS = Number(fpsStr);
const amostras = Number(amostrasStr);
const alvo = resolve(pasta, nome);
const audioPath = join(pasta, 'audio.wav');

async function main() {
  if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status !== 0)
    throw Error('FFmpeg não encontrado.');
  if (!existsSync(audioPath))
    throw Error('audio.wav não encontrado. Execute python3 audio.py primeiro.');

  const html = pathToFileURL(compilar(pasta));
  html.searchParams.set('headless', '1');

  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-gpu', '--disable-background-networking', '--no-first-run', '--mute-audio'],
  });

  let proc;
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    let erro;
    page.on('pageerror', e => { erro = e; });
    page.on('console', m => { if (m.type() === 'error') erro = Error(m.text().slice(0, 600)); });
    await page.route(/^https?:/, r => r.abort());
    await page.goto(html.href);
    await page.waitForFunction(() => window.ready === true);
    await page.evaluate(() => document.fonts.ready);
    if (erro) throw erro;

    const total = fim - inicio;
    const args = [
      '-y', '-v', 'error',
      '-f', 'image2pipe', '-framerate', String(FPS), '-vcodec', 'png', '-i', 'pipe:0',
      '-ss', String(inicio / FPS), '-t', String(total / FPS), '-i', audioPath,
      '-map', '0:v:0', '-map', '1:a:0',
      '-c:v', 'libx264', '-crf', '17', '-preset', 'fast', '-g', String(FPS),
      '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
      '-movflags', '+faststart',
      alvo,
    ];
    proc = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'inherit'] });
    const done = once(proc, 'close');
    proc.stdin.on('error', e => { erro = e; });

    const exposicao = (q, base) => {
      const transicao =
        (q >= 240 && q <= 325) ||
        (q >= 575 && q <= 655) ||
        (q >= 900 && q <= 985) ||
        (q >= 1235 && q <= 1320) ||
        (q >= 1530 && q <= 1620);
      const rapido =
        (q >= 100 && q <= 210) ||
        (q >= 675 && q <= 825) ||
        (q >= 1290 && q <= 1465);
      const obt = transicao ? 0.58 : rapido ? 0.52 : 0.45;
      const n = base > 1 ? base : transicao ? 4 : rapido ? 2 : 1;
      return [n, obt];
    };

    for (let q = inicio; q < fim; q++) {
      const t = q / FPS;
      const [n, obt] = exposicao(q, amostras);
      const png = await page.evaluate(([time, m, o]) => {
        window.renderFrame(time, m, o);
        return document.getElementById('saida').toDataURL('image/png').split(',')[1];
      }, [t, n, obt]);
      if (erro || !png) throw erro || Error('Falha no quadro ' + q);
      await new Promise((ok, fail) => proc.stdin.write(Buffer.from(png, 'base64'), e => e ? fail(e) : ok()));
      if ((q - inicio) % (FPS * 5) === 0 || q === fim - 1) {
        console.log(`Quadro ${q - inicio + 1} / ${total} (${t.toFixed(1)}s, n=${n}, obt=${obt})`);
      }
    }
    proc.stdin.end();
    const [code] = await done;
    if (code !== 0) throw Error('FFmpeg falhou com código ' + code);
    console.log('Renderizado:', alvo);
  } finally {
    if (proc && proc.exitCode == null) proc.kill();
    await browser.close();
  }
}

main().catch(e => { console.error(e.message); process.exitCode = 1; });
