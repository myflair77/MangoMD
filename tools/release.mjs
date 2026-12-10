import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { readFile, writeFile, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const { version } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
const file = 'MangoMD-Setup-' + version + '-x64.exe'
const path = join(root, 'release', file)
const hash = createHash('sha256')
const updateHash = createHash('sha512')
for await (const chunk of createReadStream(path)) {
  hash.update(chunk)
  updateHash.update(chunk)
}
const sha256 = hash.digest('hex')
const sha512 = updateHash.digest('base64')
const blockmap = file + '.blockmap'
const mapHash = createHash('sha256').update(await readFile(path + '.blockmap')).digest('hex')
await writeFile(join(root, 'release/SHA256SUMS.txt'), sha256 + '  ' + file + '\n' + mapHash + '  ' + blockmap + '\n')
await writeFile(
  join(root, 'vercel/release.json'),
  JSON.stringify({ version, file, bytes: (await stat(path)).size, sha256, sha512 }, null, 2) + '\n',
)
