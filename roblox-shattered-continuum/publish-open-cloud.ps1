param(
  [Parameter(Mandatory = $true)][string]$ApiKey,
  [Parameter(Mandatory = $true)][string]$UniverseId,
  [Parameter(Mandatory = $true)][string]$PlaceId
)

$placeFile = Join-Path $PSScriptRoot "ShatteredContinuum.rbxlx"
if (-not (Test-Path -LiteralPath $placeFile)) {
  Write-Error "Missing $placeFile"
  exit 1
}

$url = "https://apis.roblox.com/universes/v1/$UniverseId/places/$PlaceId/versions?versionType=Published"
$bytes = [System.IO.File]::ReadAllBytes($placeFile)

Write-Host "Publishing ShatteredContinuum.rbxlx to Roblox Open Cloud ($url)..."
$response = Invoke-RestMethod -Method Post -Uri $url -Headers @{
  "x-api-key" = $ApiKey
} -ContentType "application/xml" -Body $bytes

Write-Host "Published Place Version:"
$response | ConvertTo-Json -Depth 4
