param(
  [Parameter(Mandatory = $true)][string]$SourceDir,
  [Parameter(Mandatory = $true)][string]$DestZip
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$absSource = (Resolve-Path -LiteralPath $SourceDir).Path.TrimEnd('\', '/')
$absDest = if ([System.IO.Path]::IsPathRooted($DestZip)) {
  $DestZip
} else {
  [System.IO.Path]::GetFullPath((Join-Path (Get-Location).Path $DestZip))
}

if (Test-Path -LiteralPath $absDest) {
  Remove-Item -LiteralPath $absDest -Force
}

$zip = [System.IO.Compression.ZipFile]::Open($absDest, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  $files = Get-ChildItem -LiteralPath $absSource -Recurse -File
  $prefixLen = $absSource.Length + 1
  foreach ($file in $files) {
    $entryName = $file.FullName.Substring($prefixLen).Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
      $zip,
      $file.FullName,
      $entryName,
      [System.IO.Compression.CompressionLevel]::Optimal
    ) | Out-Null
  }
} finally {
  $zip.Dispose()
}

Write-Output "Created POSIX zip: $absDest ($( (Get-Item -LiteralPath $absDest).Length ) bytes)"
