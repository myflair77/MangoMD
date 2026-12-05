const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const exe = path.join(root, 'release', 'win-unpacked', 'MangoMD.exe')
if (!fs.existsSync(exe)) throw Error('Unpacked MangoMD.exe not found: ' + exe)

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'mangomd-smoke-'))
const sampleMd = path.join(work, '한글-테스트-문서.md')
const expectedPdf = path.join(work, '한글-테스트-문서.pdf')
const userData = path.join(work, 'profile')

fs.writeFileSync(
  sampleMd,
  [
    '# MangoMD 스모크 테스트',
    '',
    '이 문서는 **MangoMD**의 탐색기 우클릭 PDF 변환 기능을 검증합니다.',
    '',
    '| 항목 | 결과 |',
    '| --- | --- |',
    '| 한글 경로 | 정상 |',
    '| PDF 변환 | 정상 |',
    '',
    '- [x] 로컬 실행',
    '- [x] AI 기능 제거',
  ].join('\n'),
  'utf8',
)

try {
  execFileSync(exe, [`--user-data-dir=${userData}`, `--mango-export-pdf=${sampleMd}`], {
    stdio: 'inherit',
    timeout: 60_000,
  })
  if (!fs.existsSync(expectedPdf)) throw Error('PDF was not created: ' + expectedPdf)
  const buf = fs.readFileSync(expectedPdf)
  if (!buf.subarray(0, 5).equals(Buffer.from('%PDF-'))) {
    throw Error('Output is not a valid PDF file')
  }
  console.log('Smoke test passed:', expectedPdf, buf.length, 'bytes')
} finally {
  fs.rmSync(work, { recursive: true, force: true })
}
