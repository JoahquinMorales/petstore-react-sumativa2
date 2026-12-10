<#
.SYNOPSIS
    Inicia el backend Spring Boot (puerto 8080) buscando automaticamente Maven (PATH o cache .m2/wrapper).
#>

$ErrorActionPreference = "Stop"

$RootDir = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$BackendDir = Join-Path $RootDir "backend"

# 1. Buscar mvn en PATH o en ~/.m2/wrapper/dists
$MvnCmd = (Get-Command mvn -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source -First 1)

if (-not $MvnCmd) {
    $WrapperDir = Join-Path $env:USERPROFILE ".m2\wrapper\dists"
    if (Test-Path $WrapperDir) {
        $MvnCmd = Get-ChildItem $WrapperDir -Recurse -Filter "mvn.cmd" -ErrorAction SilentlyContinue |
            Select-Object -ExpandProperty FullName -First 1
    }
}

if (-not $MvnCmd) {
    Write-Error "No se encontro Maven (mvn). Instala Maven o ejecuta PetstoreBackendApplication desde VS Code / IntelliJ."
    exit 1
}

Write-Host "Usando Maven en: $MvnCmd" -ForegroundColor Cyan

# Liberar puerto 8080 si quedo una instancia anterior corriendo
$Procesos8080 = Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique
foreach ($procId in $Procesos8080) {
    Write-Host "Deteniendo proceso anterior en puerto 8080 (PID $procId)..." -ForegroundColor Yellow
    Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
}
if ($Procesos8080) {
    Start-Sleep -Seconds 1
}

Write-Host "Iniciando backend Spring Boot en http://localhost:8080 ..." -ForegroundColor Green

Set-Location $BackendDir
& $MvnCmd spring-boot:run
