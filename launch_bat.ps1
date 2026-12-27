param([int]$DelaySec = 0)

if ($DelaySec -gt 0) {
    Start-Sleep -Seconds $DelaySec
}

$batName = "Ch$([char]0x1EA1)y Ph$([char]0x00F2)ng T$([char]0x1EAD)p Vai.bat"
$batPath = Join-Path $PSScriptRoot $batName

if (Test-Path -LiteralPath $batPath) {
    Start-Process -FilePath $batPath -WorkingDirectory $PSScriptRoot
}
