/**
 * Renders still images of the 3D objects (for review, or for a still version)
 * from the same studio and materials as the live objects.
 *   npm run dev            (in another terminal)
 *   node scripts/render-icons.cjs [outDir] [kinds...]
 * Writes transparent PNGs; convert to WebP with:
 *   ffmpeg -i mission.png -c:v libwebp -quality 88 mission.webp
 */
const { chromium } = require('playwright')
const path = require('node:path')

const out = process.argv[2] || process.cwd()
const kinds = process.argv.slice(3).length ? process.argv.slice(3) : ['conseil', 'formation', 'recherche', 'mission', 'vision']
const base = process.env.DEV_URL || 'http://127.0.0.1:5173'

;(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const page = await browser.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1 })
  for (const k of kinds) {
    const [kind, level = 'idle'] = k.split(':')
    await page.goto(`${base}/tools/icons.html?kind=${kind}&level=${level}`, { waitUntil: 'networkidle' })
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 })
    await page.addStyleTag({ content: 'html,body{background:transparent!important}' })
    await page.locator('#stage').screenshot({ path: path.join(out, `${kind}${level !== 'idle' ? '-' + level : ''}.png`), omitBackground: true })
    console.log('rendered', k)
  }
  await browser.close()
})()
