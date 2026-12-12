<#
.SYNOPSIS
    Empaqueta el proyecto PetStore en dos archivos .zip limpios para la entrega del Examen Final Transversal:
    - PetStore-Frontend.zip (excluye node_modules, build, coverage, backend, .git y .zip)
    - PetStore-Backend.zip  (excluye target)
#>

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$RootDir = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$OutDir = Join-Path $RootDir "entregables_zip"

if (Test-Path $OutDir) {
    Remove-Item $OutDir -Recurse -Force
}
New-Item -ItemType Directory -Path $OutDir | Out-Null

# 1. Empaquetar Frontend sin node_modules ni carpetas temporales
$TempFront = Join-Path $OutDir "tmp_frontend"
New-Item -ItemType Directory -Path $TempFront | Out-Null

$ExcluidosFront = @("node_modules", "build", "coverage", "backend", ".git", "entregables_zip")
Get-ChildItem -Path $RootDir -Force | Where-Object {
    $ExcluidosFront -notcontains $_.Name -and $_.Extension -ne ".zip"
} | ForEach-Object {
    Copy-Item -Path $_.FullName -Destination (Join-Path $TempFront $_.Name) -Recurse -Force
}

$ZipFront = Join-Path $OutDir "PetStore-ET_FINAL-Frontend.zip"
Compress-Archive -Path (Join-Path $TempFront "*") -DestinationPath $ZipFront -Force
Remove-Item $TempFront -Recurse -Force

# 2. Empaquetar Backend sin target
$TempBack = Join-Path $OutDir "tmp_backend"
New-Item -ItemType Directory -Path $TempBack | Out-Null

$BackendDir = Join-Path $RootDir "backend"
Get-ChildItem -Path $BackendDir -Force | Where-Object {
    $_.Name -notlike "target*"
} | ForEach-Object {
    Copy-Item -Path $_.FullName -Destination (Join-Path $TempBack $_.Name) -Recurse -Force
}

$ZipBack = Join-Path $OutDir "PetStore-ET_FINAL-Backend.zip"
Compress-Archive -Path (Join-Path $TempBack "*") -DestinationPath $ZipBack -Force
Remove-Item $TempBack -Recurse -Force

Write-Host "Entregables generados correctamente en: $OutDir" -ForegroundColor Green
Get-ChildItem $OutDir | Select-Object Name, @{Name="Tamano_KB";Expression={[math]::Round($_.Length / 1KB, 1)}}
