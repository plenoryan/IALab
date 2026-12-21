import { createRequire } from 'node:module'
import { spawn, spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'

const pasta = dirname(fileURLToPath(import.meta.url))
const FPS = 30
const DURATION = 30
const TOTAL = FPS * DURATION
const htmlPath = join(pasta, 'index.html')
const audioPath = join(pasta, 'audio.wav')
const outPath = resolve(process.argv[2] || join(pasta, 'politica-brasil.mp4'))

async function main() {
  if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status !== 0) {
    throw Error('FFmpeg não encontrado.')
  }
  if (!existsSync(audioPath)) {
    throw Error('audio.wav não encontrado. Execute python3 audio.py primeiro.')
  }

  const { chromium } = createRequire(import.meta.url)('playwright')
  const url = pathToFileURL(htmlPath)
  url.searchParams.set('headless', '1')

  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--disable-background-networking', '--no-first-run', '--mute-audio']
  })

  let proc
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })
    let erro
    page.on('pageerror', e => { erro = e })
    page.on('console', m => { if (m.type() === 'error') erro = Error(m.text().slice(0, 500)) })
    await page.goto(url.href)
    await page.waitForFunction(() => window.ready === true)
    // Wait for local font to be loaded
    await page.evaluate(() => document.fonts.ready)
    if (erro) throw erro

    const args = [
      '-y', '-v', 'error',
      '-f', 'image2pipe', '-framerate', String(FPS), '-vcodec', 'png', '-i', 'pipe:0',
      '-i', audioPath,
      '-map', '0:v:0', '-map', '1:a:0',
      '-c:v', 'libx264', '-crf', '18', '-preset', 'fast',
      '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
      '-shortest', '-movflags', '+faststart',
      outPath
    ]
    proc = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'inherit'] })
    const done = once(proc, 'close')
    proc.stdin.on('error', e => { erro = e })

    for (let f = 0; f < TOTAL; f++) {
      const t = f / FPS
      const pngB64 = await page.evaluate(time => {
        window.renderFrame(time)
        return document.getElementById('stage').toDataURL('image/png').split(',')[1]
      }, t)
      if (erro || !pngB64) throw erro || Error('Falha no quadro ' + f)
      await new Promise((ok, fail) => proc.stdin.write(Buffer.from(pngB64, 'base64'), e => e ? fail(e) : ok()))
      if (f % 150 === 0 || f === TOTAL - 1) {
        console.log(`Quadro ${f + 1} / ${TOTAL} (${t.toFixed(1)}s)`)
      }
    }
    proc.stdin.end()
    const [code] = await done
    if (code !== 0) throw Error('FFmpeg falhou com código ' + code)
    console.log('Renderizado:', outPath)
  } finally {
    if (proc && proc.exitCode == null) proc.kill()
    await browser.close()
  }
}

main().catch(e => { console.error(e.message); process.exitCode = 1 })
