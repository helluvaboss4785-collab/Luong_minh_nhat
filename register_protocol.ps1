param([switch]$Silent)

$launcherPath = Join-Path $PSScriptRoot 'launch_bat.ps1'
$batName = "Ch$([char]0x1EA1)y Ph$([char]0x00F2)ng T$([char]0x1EAD)p Vai.bat"
$batPath = Join-Path $PSScriptRoot $batName

if (-not (Test-Path -LiteralPath $launcherPath) -or -not (Test-Path -LiteralPath $batPath)) {
    if (-not $Silent) {
        Write-Host "[ERROR] Missing launch_bat.ps1 or target .bat file in: $PSScriptRoot"
    }
    exit 1
}

$baseKey = 'HKCU:\Software\Classes\phongtapvai'
$cmdKey = Join-Path $baseKey 'shell\open\command'

if (-not (Test-Path -LiteralPath $cmdKey)) {
    New-Item -Path $cmdKey -Force | Out-Null
}

Set-ItemProperty -Path $baseKey -Name '(Default)' -Value 'URL:Phong Tap Vai Launcher'
Set-ItemProperty -Path $baseKey -Name 'URL Protocol' -Value ''

$command = 'powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $launcherPath + '"'
Set-ItemProperty -Path $cmdKey -Name '(Default)' -Value $command

if (-not $Silent) {
    Write-Host "[OK] Registered browser launcher protocol: phongtapvai://"
    Write-Host "Target batch file: $batPath"
    Write-Host "Launcher script:   $launcherPath"
}
