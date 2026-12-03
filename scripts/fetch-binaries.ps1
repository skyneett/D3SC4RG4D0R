param(
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$projectRoot = Split-Path -Parent $PSScriptRoot
$binDir = Join-Path $projectRoot 'resources\bin'
New-Item -ItemType Directory -Force -Path $binDir | Out-Null

$electronExe = Join-Path $projectRoot 'node_modules\electron\dist\electron.exe'
if (-not (Test-Path -LiteralPath $electronExe)) {
  Write-Host 'Descargando Electron...'
  & node (Join-Path $projectRoot 'node_modules\electron\install.js')
  if (-not (Test-Path -LiteralPath $electronExe)) {
    throw 'No se pudo descargar Electron. Ejecuta npm install y vuelve a intentarlo.'
  }
}

$ytdlpPath = Join-Path $binDir 'yt-dlp.exe'
if ($Force -or -not (Test-Path -LiteralPath $ytdlpPath)) {
  Write-Host 'Descargando yt-dlp...'
  Invoke-WebRequest `
    -Uri 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe' `
    -OutFile $ytdlpPath
}

$ffmpegPath = Join-Path $binDir 'ffmpeg.exe'
$ffprobePath = Join-Path $binDir 'ffprobe.exe'
if ($Force -or -not (Test-Path -LiteralPath $ffmpegPath) -or -not (Test-Path -LiteralPath $ffprobePath)) {
  Write-Host 'Descargando ffmpeg...'
  $zipPath = Join-Path $env:TEMP 'ffmpeg-release-essentials.zip'
  $extractDir = Join-Path $env:TEMP 'ffmpeg-release-essentials'

  Invoke-WebRequest `
    -Uri 'https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip' `
    -OutFile $zipPath

  if (Test-Path -LiteralPath $extractDir) {
    Remove-Item -LiteralPath $extractDir -Recurse -Force
  }

  Expand-Archive -LiteralPath $zipPath -DestinationPath $extractDir
  $ffmpeg = Get-ChildItem -LiteralPath $extractDir -Filter 'ffmpeg.exe' -Recurse | Select-Object -First 1
  $ffprobe = Get-ChildItem -LiteralPath $extractDir -Filter 'ffprobe.exe' -Recurse | Select-Object -First 1

  if (-not $ffmpeg -or -not $ffprobe) {
    throw 'No se encontraron ffmpeg.exe y ffprobe.exe en el paquete descargado.'
  }

  Copy-Item -LiteralPath $ffmpeg.FullName -Destination $ffmpegPath -Force
  Copy-Item -LiteralPath $ffprobe.FullName -Destination $ffprobePath -Force
}

& $ytdlpPath --version
& $ffmpegPath -version | Select-Object -First 1
Write-Host "Binarios listos en $binDir"
