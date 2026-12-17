import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, readdirSync } from 'node:fs'
import { resolve, join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:net'
import { chromium, expect } from '@playwright/test'

// Exercise the packed public API outside this repository and its workspace overrides.
if (!process.env.npm_execpath) throw new Error('Run pnpm verify:consumer')
const repository = resolve(import.meta.dirname, '..')
const source = JSON.parse(readFileSync(join(repository, 'src/brand/brand.studio.json'), 'utf8'))
const surfaces = { light: source.brand.colors.warmWhite, dark: source.brand.colors.graphite }
const root = mkdtempSync(join(tmpdir(), 'brand-consumer-'))
const artifacts = join(repository, '.tmp', 'consumer')
mkdirSync(artifacts, { recursive: true })
function run(args, cwd) {
  const result = spawnSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd, stdio: 'inherit', env: { ...process.env, NODE_OPTIONS: '--max-old-space-size=4096' }
  })
  if (result.error || result.status !== 0) throw result.error || new Error(`${args.join(' ')} failed`)
}
function file(path, text) {
  const target = join(root, path)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, text, 'utf8')
}
run(['pack', '--pack-destination', root], repository)
const archive = readdirSync(root).find(name => name.endsWith('.tgz'))
assert.ok(archive)
// Exercise exactly the versions resolved by this checkout's lockfile.
function installedVersion(name) {
  return JSON.parse(readFileSync(join(repository, 'node_modules', name, 'package.json'), 'utf8')).version
}
file('package.json', JSON.stringify({
  name: 'brand-consumer-check', private: true, type: 'module',
  dependencies: {
    '@happydesigns/brand': `file:./${archive}`,
    'nuxt': installedVersion('nuxt'),
    '@nuxt/ui': installedVersion('@nuxt/ui'),
    'tailwindcss': installedVersion('tailwindcss')
  }
}, null, 2))
file('nuxt.config.ts', `export default defineNuxtConfig({
  extends: ['@happydesigns/brand'], css: ['~/assets/css/main.css'],
  compatibilityDate: '2026-08-01', devtools: { enabled: false }
})\n`)
file('app/assets/css/main.css', '@import "tailwindcss";\n@import "@nuxt/ui";\n@import "@happydesigns/brand/styles.css";\n')
file('app/app.config.ts', `export default defineAppConfig({ ui: { button: { defaultVariants: { size: 'xl' } } } })\n`)
file('app/app.vue', `<template><UApp><main class="p-8 space-y-6">
  <HDWordmark /><h1 class="text-3xl">Native brand consumer</h1>
  <UButton id="consumer-action">Consumer override</UButton>
  <UButton id="explicit-size" size="sm">Consumer override</UButton>
  <UInput placeholder="Project name" /><UAlert title="Ready for review" />
  <UColorModeButton />
</main></UApp></template>\n`)
run(['install'], root)
const lock = readFileSync(join(root, 'pnpm-lock.yaml'), 'utf8')
assert.doesNotMatch(lock, /@happydesigns\/id|(?:^|\s)docus:/m)
const packed = join(root, 'node_modules', '@happydesigns', 'brand')
assert.ok(!readdirSync(packed).includes('docs'))
assert.ok(!readdirSync(packed).includes('studio'))
run(['exec', 'nuxt', 'build'], root)

const reservation = createServer()
await new Promise(resolve => reservation.listen(0, '127.0.0.1', resolve))
const port = reservation.address().port
await new Promise(resolve => reservation.close(resolve))
const server = spawn(process.execPath, ['.output/server/index.mjs'], {
  cwd: root, env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) }, stdio: 'inherit'
})
let browser
try {
  const url = `http://127.0.0.1:${port}`
  let ready = false
  for (let attempt = 0; attempt < 60; attempt++) {
    if (await fetch(url).then(response => response.ok).catch(() => false)) {
      ready = true
      break
    }
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  assert.ok(ready, 'Built consumer must serve HTTP 200')
  browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'light' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(url)
  await page.getByRole('heading', { name: 'Native brand consumer' }).waitFor()
  await page.getByRole('button', { name: /Switch to dark mode/ }).waitFor()
  const checkSurface = async (mode) => {
    await expect.poll(() => page.locator('body').evaluate((el, token) => {
      const sample = document.createElement('span')
      sample.style.backgroundColor = token
      el.append(sample)
      const expected = getComputedStyle(sample).backgroundColor
      sample.remove()
      return getComputedStyle(el).backgroundColor === expected
    }, surfaces[mode]), { message: 'The rendered surface follows the brand source' }).toBe(true)
  }
  await checkSurface('light')
  await expect.poll(async () => {
    const overridden = await page.locator('#consumer-action').boundingBox()
    const explicit = await page.locator('#explicit-size').boundingBox()
    return overridden.height > explicit.height
  }, { message: 'The consumer xl default renders larger than an explicit sm control' }).toBe(true)
  const logo = page.getByRole('img', { name: 'happydesigns' })
  await expect(logo).toBeVisible()
  const mark = logo.locator('svg[data-hd-mark]')
  await expect(mark).toHaveCount(1)
  await expect(mark).toBeVisible()
  expect(await mark.locator('path').count()).toBeGreaterThan(0)
  assert.equal((await fetch(`${url}/favicon.svg`)).status, 200)
  await page.screenshot({ path: join(artifacts, 'light.png') })
  await page.getByRole('button', { name: /Switch to dark mode/ }).click()
  await page.locator('html.dark').waitFor()
  await checkSurface('dark')
  await page.screenshot({ path: join(artifacts, 'dark.png') })
  assert.deepEqual(errors, [])
  writeFileSync(join(artifacts, 'result.json'), JSON.stringify({ root, installed: true, built: true, rendered: true, idRuntime: false, consumerOverride: true }, null, 2))
} finally {
  await browser?.close()
  server.kill()
}
console.log(`Verified packed native consumer: ${root}`)
