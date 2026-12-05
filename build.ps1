[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$project = $PSScriptRoot
$drive = (Split-Path -Qualifier $project).TrimEnd(':')
$fsType = (Get-Volume -DriveLetter $drive -ErrorAction SilentlyContinue).FileSystemType
if ($env:MANGOMD_UPSTREAM) {
    $source = $env:MANGOMD_UPSTREAM
} elseif ($fsType -and $fsType -ne 'NTFS') {
    $source = Join-Path $env:LOCALAPPDATA 'MangoMD-build\upstream'
} else {
    $source = Join-Path $project 'upstream'
}
$env:MANGOMD_UPSTREAM = $source
function Run-Checked($exe, [string[]]$arguments) {
    & $exe @arguments
    if ($LASTEXITCODE -ne 0) { throw "$exe exited with $LASTEXITCODE" }
}
Push-Location -LiteralPath $project
try {
    if (!(Test-Path -LiteralPath $source)) {
        New-Item -ItemType Directory -Force -Path (Split-Path -Parent $source) | Out-Null
        Run-Checked git @('clone','--depth','1','--branch','v0.13.6','https://github.com/pblsketch/ieumoffice.git',$source)
        $baseCommit = git -C $source rev-parse HEAD
        if ($baseCommit -ne '053efd211824dc5c9b90f2dbe81608964411a701') { throw 'Unexpected upstream commit' }
        Run-Checked git @('-C',$source,'switch','-c','mangomd')
        Run-Checked git @('-C',$source,'apply','--whitespace=nowarn',(Join-Path $project 'tools/ieumoffice-v0.13.6.patch'))
    }
    if (!(Test-Path -LiteralPath (Join-Path $source 'apps/shell/src/main/mango.ts'))) {
        throw 'The existing upstream directory does not contain the MangoMD fork.'
    }
    Push-Location -LiteralPath $source
    try {
        Run-Checked npm.cmd @('ci','--ignore-scripts','--no-audit','--no-fund')
        Run-Checked node @('node_modules/electron/install.js')
        foreach ($module in @('markdown','shell')) {
            Push-Location -LiteralPath (Join-Path $source "apps/$module")
            try {
                $options = @('--max-old-space-size=8192','../../node_modules/electron-vite/bin/electron-vite.js','build')
                if ($module -eq 'shell') { $options += @('--config','mango.config.ts') }
                Run-Checked node $options
            } finally { Pop-Location }
        }
    } finally { Pop-Location }
    Run-Checked node @('tools/package.cjs')
    Run-Checked node @('tools/release.mjs')
} finally { Pop-Location }
