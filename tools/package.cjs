const fs = require('node:fs')
const os = require('node:os')
const { execFileSync } = require('node:child_process')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const pkg = require(path.join(root, 'package.json'))
const upstream = process.env.MANGOMD_UPSTREAM || path.join(root, 'upstream')
const installed = process.env.MANGOMD_RESOURCES_DIR || ''
const installedResources = installed ? path.join(installed, 'resources') : ''

fs.mkdirSync(path.join(root, '.build'), { recursive: true })
const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'mangomd-stage-'))
const appDir = path.join(upstream, 'apps')
const copy = (src, dest) => fs.cpSync(src, dest, { recursive: true })

fs.mkdirSync(stage, { recursive: true })
copy(path.join(root, 'package.json'), path.join(stage, 'package.json'))
copy(path.join(appDir, 'shell/out-mango'), path.join(stage, 'shell'))
for (const dir of ['preload', 'renderer']) {
  copy(path.join(appDir, 'markdown/out', dir), path.join(stage, 'markdown', dir))
}

const notice = path.join(root, '.build', 'NOTICE.txt')
const upstreamNotice = fs.existsSync(path.join(upstream, 'NOTICE'))
  ? fs.readFileSync(path.join(upstream, 'NOTICE'), 'utf8')
  : ''
fs.writeFileSync(
  notice,
  `MangoMD ${pkg.version}\nStandalone local Markdown viewer and editor built with open-source projects (Electron, React, TipTap/ProseMirror, Marked, KaTeX, Mermaid).\n\n` +
    upstreamNotice,
)

const shellIcons = path.join(root, '.build', 'ShellIcons.exe')
const compiler = path.join(process.env.SystemRoot, 'Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe')
execFileSync(compiler, [
  '/nologo', '/optimize+', '/reference:System.Drawing.dll', '/out:' + shellIcons,
  path.join(root, 'tools', 'ShellIcons.cs'),
], { windowsHide: true })

const extras = [
  { from: path.join(root, 'docs/guide'), to: 'guide' },
  { from: path.join(upstream, 'node_modules/@embedpdf/pdfium/dist/pdfium.wasm'), to: 'wasm/pdfium.wasm' },
  { from: path.join(upstream, 'packages/print-layout/wasm/pkg/print_layout_wasm_bg.wasm'), to: 'wasm/print_layout_bg.wasm' },
  { from: path.join(upstream, 'node_modules/@embedpdf/pdfium/LICENSE.pdfium'), to: 'wasm/LICENSE.pdfium' },
  { from: path.join(upstream, 'node_modules/@embedpdf/pdfium/LICENSE'), to: 'wasm/LICENSE.embedpdf' },
  { from: shellIcons, to: 'ShellIcons.exe' },
  { from: path.join(root, 'assets/MangoMD.ico'), to: `MangoMD-${pkg.version}.ico` },
  { from: path.join(root, 'assets/MangoMD.png'), to: 'MangoMD.png' },
  { from: notice, to: 'NOTICE.txt' },
]

if (fs.existsSync(path.join(upstream, 'LICENSE'))) {
  extras.push({ from: path.join(upstream, 'LICENSE'), to: 'LICENSE.txt' })
}

for (const file of ['ui-fonts', 'THIRD-PARTY-NOTICES.txt']) {
  if (!installedResources) continue
  const donorPath = path.join(installedResources, file)
  if (fs.existsSync(donorPath)) {
    extras.push({ from: donorPath, to: file })
  }
}

const electronPkg = require(path.join(upstream, 'node_modules/electron/package.json'))
const builder = require(path.join(upstream, 'node_modules/electron-builder'))
builder
  .build({
    projectDir: stage,
    targets: builder.Platform.WINDOWS.createTarget(
      process.argv.includes('--dir') ? 'dir' : 'nsis',
      builder.Arch.x64,
    ),
    publish: 'never',
    config: {
      appId: 'org.mangomd.desktop',
      productName: 'MangoMD',
      publish: {
        provider: 'generic',
        url: 'https://mangomd.vercel.app/',
        // GitHub release assets support single HTTP byte ranges.
        useMultipleRangeRequest: false,
      },
      electronVersion: electronPkg.version,
      electronDist: path.join(upstream, 'node_modules/electron/dist'),
      directories: { output: path.join(root, 'release') },
      asar: false,
      npmRebuild: false,
      compression: 'maximum',
      artifactName: 'MangoMD-Setup-${version}-x64.${ext}',
      extraResources: extras,
      win: {
        target: 'nsis',
        icon: path.join(root, 'assets/MangoMD.ico'),
        requestedExecutionLevel: 'asInvoker',
      },
      nsis: {
        include: path.join(root, 'tools/explorer-menu.nsh'),
        installerIcon: path.join(root, 'assets/MangoMD.ico'),
        uninstallerIcon: path.join(root, 'assets/MangoMD.ico'),
        oneClick: false,
        perMachine: false,
        allowToChangeInstallationDirectory: true,
        createDesktopShortcut: true,
        createStartMenuShortcut: true,
        runAfterFinish: false,
        installerLanguages: ['ko_KR', 'en_US'],
      },
    },
  })
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
