# Verifie que chaque copie de Google Doc est identique a l'original.
# Le corps du fichier (apres l'en-tete ---) est compare a l'empreinte SHA-256
# calculee dans le navigateur au moment de la copie.
$dir = $PSScriptRoot
$sums = Get-Content -Raw -Encoding UTF8 (Join-Path $dir '_checksums.json') | ConvertFrom-Json
$sha = [Security.Cryptography.SHA256]::Create()
$ok = 0; $bad = 0
foreach ($p in $sums.PSObject.Properties) {
  $f = Join-Path $dir $p.Name
  if (-not (Test-Path $f)) { "MANQUANT  $($p.Name)"; $bad++; continue }
  $t = [IO.File]::ReadAllText($f, [Text.Encoding]::UTF8) -replace "`r`n", "`n"
  $i = $t.IndexOf("`n---`n`n")
  $body = $t.Substring($i + 6)
  if ($body.EndsWith("`n")) { $body = $body.Substring(0, $body.Length - 1) }
  $h = -join ($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($body)) | ForEach-Object { $_.ToString('x2') })
  if ($h -eq $p.Value) { "OK        $($p.Name)"; $ok++ } else { "DIFFERENT $($p.Name)"; $bad++ }
}
"--- $ok identiques, $bad a corriger"
