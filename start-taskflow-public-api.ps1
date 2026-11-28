$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

Write-Host 'Iniciando o backend e o tunel HTTPS...'
& docker compose --profile public-api up -d backend cloudflared
if ($LASTEXITCODE -ne 0) {
    throw 'Docker Compose nao conseguiu iniciar os servicos.'
}

$containerId = (& docker compose --profile public-api ps -q cloudflared | Out-String).Trim()
if ([string]::IsNullOrWhiteSpace($containerId)) {
    throw 'Container cloudflared nao foi encontrado.'
}

$publicUrl = $null
$deadline = (Get-Date).AddSeconds(90)
while ((Get-Date) -lt $deadline -and [string]::IsNullOrWhiteSpace($publicUrl)) {
    $logText = (& cmd.exe /d /c "docker logs --tail 200 $containerId 2>&1" | Out-String)
    $matches = [regex]::Matches($logText, 'https://[a-z0-9-]+\.trycloudflare\.com')
    if ($matches.Count -gt 0) {
        $publicUrl = $matches[$matches.Count - 1].Value
        break
    }
    Start-Sleep -Seconds 2
}

if ([string]::IsNullOrWhiteSpace($publicUrl)) {
    throw 'O tunel nao publicou uma URL em 90 segundos. Veja com: docker logs taskflow-cloudflared-1'
}

$probe = & curl.exe --silent --show-error --max-time 30 --output NUL --write-out 'HTTP=%{http_code};TLS=%{ssl_verify_result}' "$publicUrl/"
if ($LASTEXITCODE -ne 0) {
    throw "Nao foi possivel acessar $publicUrl"
}

$status = [regex]::Match($probe, 'HTTP=(\d{3});TLS=(\d+)')
if (-not $status.Success -or [int]$status.Groups[1].Value -ge 500 -or $status.Groups[2].Value -ne '0') {
    throw "A verificacao HTTPS falhou: $probe"
}

Write-Host "API publica: $publicUrl"
Write-Host "Verificacao externa: HTTP $($status.Groups[1].Value), TLS valido"
Write-Host 'Mantenha o Docker e este computador ligados para manter a API acessivel.'
Write-Host 'Se o tunel reiniciar, rode este script novamente e use a URL nova.'
