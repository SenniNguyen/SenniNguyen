import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { config } from './lib/utils.mjs'
import { preview } from './preview.mjs'
import { mkdir } from 'node:fs/promises'

const server = preview(0)
await once(server, 'listening')
const base = 'http://127.0.0.1:' + server.address().port
const browser = await chromium.launch()
try {
  await mkdir('screenshots', { recursive: true })
  const page = await browser.newPage({ viewport: { width: 896, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (!r.ok()) errors.push(r.url())
  })
  await page.goto(base)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  const capture = async (selector, name) =>
    page.locator(selector).screenshot({ path: `screenshots/${name}.png` })
  const loaded = () => page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())))
  await page.getByRole('checkbox').check()
  await loaded()
  await capture('article', 'desktop-dark')
  await capture('img[src*="/header."]', 'hero')
  await capture('img[src*="/stack."]', 'skills')
  await capture('img[src*="/streak."]', 'contributions')
  await capture('p:has(img[src*="/project-"])', 'projects')
  await click('Light')
  await loaded()
  await capture('article', 'desktop-light')
  await click('Side by side')
  await loaded()
  assert.equal(await page.locator('article').count(), 2)
  await page.setViewportSize({ width: 1400, height: 960 })
  await page.screenshot({ path: 'screenshots/comparison.png' })
  await click('Dark')
  await click('Mobile')
  await page.setViewportSize({ width: 390, height: 844 })
  await loaded()
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= 390))
  await capture('article', 'mobile-dark')
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    reducedMotion: 'reduce',
  })
  await phone.goto(base)
  await phone.locator('article').screenshot({ path: 'screenshots/mobile-dark-3x.png' })
  await phone.close()
  await page.getByRole('checkbox').uncheck()
  await loaded()
  const urls = await page.locator('img').evaluateAll((imgs) => imgs.map((img) => img.src))
  const svg = await browser.newPage({ viewport: { width: 1280, height: 460 } })
  for (const url of urls.flatMap((url) => [url, url.replace('/dark/', '/light/')])) {
    await svg.goto(url)
    await svg.evaluate(() => document.fonts.ready)
    const check = await svg.evaluate(() => {
      const root = document.documentElement,
        box = root.viewBox.baseVal
      const overflows = [...document.querySelectorAll('text')].filter((el) => {
        const b = el.getBBox()
        return b.x < 0 || b.y < 0 || b.x + b.width > box.width || b.y + b.height > box.height
      })
      return {
        overflow: overflows.map((el) => el.textContent),
        animations: document.getAnimations().length,
        fonts: [...document.fonts].map((f) => f.status),
      }
    })
    assert.deepEqual(check.overflow, [], url + ' ' + check.overflow)
    assert.deepEqual(check.fonts, ['loaded'], url)
    assert.equal(check.animations > 0, config.motion.enabled, url)
    if (url.endsWith('/dark/header.svg') || url.endsWith('/dark/streak.svg')) {
      for (const time of [600, 2550, 5700, 10800]) {
        await svg.evaluate(
          (ms) =>
            document.getAnimations().forEach((a) => {
              a.pause()
              a.currentTime = ms
            }),
          time,
        )
        await svg.screenshot({
          path: 'screenshots/' + url.split('/').pop().split('.')[0] + '-' + time + '.png',
        })
      }
    }
    await svg.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await svg.evaluate(() => document.getAnimations().length), 0)
    await svg.emulateMedia({ reducedMotion: 'no-preference' })
  }
  assert.deepEqual(errors, [])
  console.log('Browser checks passed for ' + urls.length * 2 + ' images')
} finally {
  await browser.close()
  server.close()
}
