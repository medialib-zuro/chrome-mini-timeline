param(
    [switch]$KeepStaging,
    [string]$OutDir = (Join-Path $PSScriptRoot "dist")
)

$root = $PSScriptRoot
$staging = Join-Path $OutDir "src"
$out = Join-Path $OutDir "mini-timeline.zip"

if (Test-Path $OutDir) {
    Remove-Item $OutDir -Recurse -Force
}
New-Item -ItemType Directory -Path $staging -Force | Out-Null

$files = @(
    "manifest.json",
    "background.js",
    "content.js",
    "content.css",
    "sites.js",
    "options.html",
    "options.js"
)
$dirs = @("_locales", "icons")

foreach ($file in $files) {
    Copy-Item (Join-Path $root $file) (Join-Path $staging $file)
    Write-Host "added $file"
}
foreach ($dir in $dirs) {
    Copy-Item (Join-Path $root $dir) (Join-Path $staging $dir) -Recurse -Force
    Write-Host "added $dir\"
}

Compress-Archive -Path (Join-Path $staging "*") -DestinationPath $out -Force

Write-Host ""
Write-Host "created: $out"

$stagingPath = Join-Path $staging "*"
$entries = Get-ChildItem -Path $stagingPath -Recurse | ForEach-Object { $_.FullName.Substring($staging.Length + 1) }
foreach ($entry in $entries) {
    Write-Host "  $entry"
}
Write-Host ""
Write-Host ((Join-Path $OutDir "mini-timeline.zip") + " size: " + [math]::Round((Get-Item $out).Length / 1KB, 1) + " KB")

if (-not $KeepStaging) {
    Remove-Item $staging -Recurse -Force
}