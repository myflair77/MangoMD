import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = dirname(fileURLToPath(import.meta.url))
const release = JSON.parse(readFileSync(join(dir, 'release.json'), 'utf8'))
const preview = process.argv.includes('--local-preview')
const url = preview
  ? '../../release/' + encodeURIComponent(release.file)
  : process.env.INSTALLER_URL
if (!url || (!preview && new URL(url).protocol !== 'https:'))
  throw Error('Set INSTALLER_URL to the public HTTPS URL of the MangoMD installer.')
const target = preview ? join(dir, '../.build/site-preview') : join(dir, 'public')
const html = readFileSync(join(dir, 'index.template.html'), 'utf8')
  .replaceAll(
    '@@URL@@',
    url.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;'),
  )
  .replaceAll('@@VERSION@@', release.version)
  .replaceAll('@@SIZE@@', (release.bytes / 1e6).toFixed(1))
  .replaceAll('@@SHA@@', release.sha256)
mkdirSync(target, { recursive: true })
cpSync(join(dir, 'assets'), join(target, 'assets'), { recursive: true })
writeFileSync(join(target, 'index.html'), html)
if (!preview) {
  if (
    !/^[A-Za-z0-9+/]{86}==$/.test(release.sha512) ||
    !new URL(url).pathname.endsWith('/' + release.file)
  )
    throw Error('Installer URL or SHA-512 does not match release metadata.')
  const file = { url, sha512: release.sha512, size: release.bytes }
  writeFileSync(
    join(target, 'latest.yml'),
    JSON.stringify({
      version: release.version,
      files: [file],
      path: url,
      sha512: release.sha512,
    }),
  )
}
