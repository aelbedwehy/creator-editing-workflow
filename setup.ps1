$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$release = 'v24.23.0'
$runtime = if ($env:EDITING_WORKFLOW_HOME) { $env:EDITING_WORKFLOW_HOME } else { Join-Path $env:LOCALAPPDATA 'Editing Workflow' }
$installDir = Join-Path $runtime "node-$release"
$node = Join-Path $installDir 'node.exe'
$architecture = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
if ($architecture -notin @('ARM64', 'AMD64')) { throw 'INCOMPLETE - This Windows architecture is unsupported.' }
$systemNode = Get-Command node.exe -ErrorAction SilentlyContinue
if ($systemNode) {
    $version = [version]((& $systemNode.Source --version).TrimStart('v'))
    $nodeArchitecture = & $systemNode.Source -p process.arch
    if ($version -ge [version]'22.19.0' -and $nodeArchitecture -eq 'x64' -and (Test-Path -LiteralPath (Join-Path (Split-Path -Parent $systemNode.Source) 'node_modules/npm/bin/npm-cli.js'))) { $node = $systemNode.Source }
}
if (-not (Test-Path -LiteralPath $node -PathType Leaf)) {
    if ($args -contains '--check') { Write-Output 'INCOMPLETE - Node.js is missing.'; exit 1 }
    $variant = 'x64'
    $checksum = '7f8cb5585b380e593928948c25f94dedea987f5f5a8d51fbbf3b2a1511cc8772'
    $stage = Join-Path $runtime ("node-install-" + [guid]::NewGuid())
    New-Item -ItemType Directory -Force $stage | Out-Null
    try {
        $name = "node-$release-win-$variant"
        $archive = Join-Path $stage "$name.zip"
        Invoke-WebRequest "https://nodejs.org/dist/$release/$name.zip" -UseBasicParsing -TimeoutSec 240 -OutFile $archive
        if ((Get-FileHash $archive -Algorithm SHA256).Hash -ne $checksum) { throw 'Node.js checksum mismatch.' }
        Expand-Archive -LiteralPath $archive -DestinationPath $stage
        Move-Item -LiteralPath (Join-Path $stage $name) -Destination $installDir
    } finally { Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue }
}
& $node (Join-Path $root 'scripts/setup.mjs') @args
exit $LASTEXITCODE
