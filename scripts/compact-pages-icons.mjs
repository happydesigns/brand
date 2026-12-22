// Keep the complete Studio collections within the Pages Worker bundle limit.
import assert from 'node:assert/strict'
import { readdir, rm, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'

const chunks = new URL('../.output/_worker.js/chunks/_/', import.meta.url)
const files = (await readdir(chunks)).filter(name => /^icons\d*\.mjs$/.test(name))
assert(files.length, 'Expected Nitro icon chunks in the Pages build')

for (const name of files) {
  const file = new URL(name, chunks)
  const original = await import(file.href)
  const data = original.default
  const keys = Object.keys(original).filter(key => key !== 'default')
  assert(data.prefix && data.icons && keys.every(key => /^[a-zA-Z]+$/.test(key)))

  const payload = gzipSync(JSON.stringify(data), { level: 9 }).toString('base64')
  const source = `import { gunzipSync } from 'node:zlib'
import { Buffer } from 'node:buffer'
const data = JSON.parse(gunzipSync(Buffer.from('${payload}', 'base64')).toString())
export default data
export const { ${keys.join(', ')} } = data
`
  const compact = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`)
  assert.deepEqual({ ...compact }, { ...original }, name)
  await writeFile(file, source)
  await rm(new URL(`${name}.map`, chunks), { force: true })
}
