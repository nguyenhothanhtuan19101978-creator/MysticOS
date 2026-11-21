[CmdletBinding()]
param()
$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$ConfigPath = Join-Path $RepoRoot ".env.mysticos-auth.ps1"
$DataRoot = Join-Path $RepoRoot "data\auth-local"
$CredentialDir = Join-Path $DataRoot "founder-credential"
$RegistryDir = Join-Path $DataRoot "founder-registry"
$SessionDir = Join-Path $DataRoot "founder-sessions"
$NonceDir = Join-Path $DataRoot "founder-nonces"
function Stop-Setup([string]$Message) { Write-Host "[BLOCKED] $Message" -ForegroundColor Yellow; exit 1 }
if ($env:NODE_ENV -eq "production" -or $env:MYSTICOS_ENVIRONMENT -eq "production") { Stop-Setup "Production environment detected. This wizard is local-only." }
if (-not $env:OS -or $env:OS -ne "Windows_NT") { Stop-Setup "Windows is required to apply and verify NTFS ACLs." }
if (-not (Get-Command icacls.exe -ErrorAction SilentlyContinue)) { Stop-Setup "icacls.exe is required." }
if (Test-Path -LiteralPath $ConfigPath) { Stop-Setup "Local auth config already exists. Refusing to overwrite keys or settings." }
$NodeVersion = (& node --version 2>$null)
if ($LASTEXITCODE -ne 0 -or $NodeVersion -notmatch '^v24\.18\.') { Stop-Setup "Node.js 24.18.x is required. No files were changed." }
Write-Host ""
Write-Host "MysticOS Auth Setup — LOCAL ONLY" -ForegroundColor Cyan
Write-Host "Prepares private local directories and independent step-up keys."
Write-Host "Does NOT provision a Founder, create a Zalo app, or start any service."
Write-Host "No hostname supplied; Zalo OAuth remains disabled."
$Confirmation = Read-Host 'Type LOCAL to continue'
if ($Confirmation -cne "LOCAL") { Stop-Setup "Cancelled. No files were changed." }
$Identity = [Security.Principal.WindowsIdentity]::GetCurrent()
$UserSid = $Identity.User.Value
if (-not $UserSid) { Stop-Setup "Could not resolve current Windows user SID." }
$Directories = @($DataRoot, $CredentialDir, $RegistryDir, $SessionDir, $NonceDir)
foreach ($Directory in $Directories) {
  New-Item -ItemType Directory -Path $Directory -Force | Out-Null
  & icacls.exe $Directory /inheritance:r /grant:r ("*" + $UserSid + ":(OI)(CI)F") "*S-1-5-18:(OI)(CI)F" | Out-Null
  if ($LASTEXITCODE -ne 0) { Stop-Setup "Could not restrict NTFS permissions on a local auth directory." }
}
function New-LocalKey {
  $Bytes = New-Object byte[] 32
  $Generator = [Security.Cryptography.RandomNumberGenerator]::Create()
  try { $Generator.GetBytes($Bytes); return [Convert]::ToBase64String($Bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_') }
  finally { [Array]::Clear($Bytes, 0, $Bytes.Length); $Generator.Dispose() }
}
$SigningKey = New-LocalKey
$ServiceKey = New-LocalKey
while ($ServiceKey -ceq $SigningKey) { $ServiceKey = New-LocalKey }
function Quote-PowerShellLiteral([string]$Value) { return "'" + $Value.Replace("'", "''") + "'" }
$CredentialPath = Join-Path $CredentialDir "founder.json"
$RegistryPath = Join-Path $RegistryDir "identity.sqlite"
$SessionPath = Join-Path $SessionDir "sessions.sqlite"
$NoncePath = Join-Path $NonceDir "service-nonces.sqlite"
$ConfigTemplateBase64 = @(
  'IyBMT0NBTCBPTkxZLiBHZW5lcmF0ZWQgYnkgTXlzdGljT1MgQXV0aCBTZXR1cC4gQ29udGFpbnMgcHJpdmF0ZSBrZXkgbWF0ZXJpYWwuCmZ1bmN0aW9uIFNldC1NeXN0aWNPU0ZvdW5kZXJQcm92aXNpb25pbmdQYXRocyB7CiAgJGVudjpNWVNUSUNPU19GT1VOREVSX0NSRURFTlRJQUxfRklMRSA9IF9fQ1JFREVOVElBTF9QQVRIX18KICAkZW52Ok1ZU1RJQ09TX0ZPVU5ERVJfSURFTlRJVFlfUkVHSVNUUllfREJfUEFUSCA9IF9fUkVHSVNUUllfUEFUSF9fCiAgV3JpdGUtSG9zdCAnW1JFQURZXSBMb2NhbCBGb3VuZGVyIHByb3Zpc2lvbmluZyBwYXRocyBzZXQgZm9yIHRoaXMgUG93ZXJTaGVsbCBzZXNzaW9uLicKfQpmdW5jdGlvbiBFbmFibGUtTXlzdGljT1NGb3VuZGVyQXV0aExvY2FsIHsKICBbQ21kbGV0QmluZGluZygpXQogIHBhcmFtKFtQYXJhbWV0ZXIoTWFuZGF0b3J5ID0gJHRydWUpXVtzdHJpbmddJEFsbG93ZWRPcmlnaW4pCiAgJENyZWRlbnRpYWxQYXRoID0gX19DUkVERU5USUFMX1BBVEhfXwogICRSZWdpc3RyeVBhdGggPSBfX1JFR0lTVFJZX1BBVEhfXwogICRTZXNzaW9uUGF0aCA9IF9fU0VTU0lPTl9QQVRIX18KICAkTm9uY2VQYXRoID0g',
  'X19OT05DRV9QQVRIX18KICB0cnkgewogICAgJE9yaWdpbiA9IFtVcmldJEFsbG93ZWRPcmlnaW4KICAgICRIb3N0TmFtZSA9ICRPcmlnaW4uRG5zU2FmZUhvc3QuVHJpbSgnWycsICddJykKICAgICRJc0xvb3BiYWNrID0gJEhvc3ROYW1lIC1jZXEgJ2xvY2FsaG9zdCcKICAgIGlmICgtbm90ICRJc0xvb3BiYWNrKSB7IHRyeSB7ICRJc0xvb3BiYWNrID0gW05ldC5JUEFkZHJlc3NdOjpJc0xvb3BiYWNrKFtOZXQuSVBBZGRyZXNzXTo6UGFyc2UoJEhvc3ROYW1lKSkgfSBjYXRjaCB7ICRJc0xvb3BiYWNrID0gJGZhbHNlIH0gfQogICAgaWYgKCRPcmlnaW4uU2NoZW1lIC1jbmUgJ2h0dHBzJyAtb3IgLW5vdCAkSXNMb29wYmFjayAtb3IgJE9yaWdpbi5BYnNvbHV0ZVVyaS5UcmltRW5kKCcvJykgLWNuZSAkQWxsb3dlZE9yaWdpbi5UcmltRW5kKCcvJykgLW9yICRPcmlnaW4uQWJzb2x1dGVQYXRoIC1uZSAnLycgLW9yICRPcmlnaW4uUXVlcnkgLW5lICcnIC1vciAkT3JpZ2luLkZyYWdtZW50IC1uZSAnJyAtb3IgJE9yaWdpbi5Vc2VySW5mbyAtbmUgJycpIHsgdGhyb3cgJ0ludmFsaWQgb3JpZ2luJyB9CiAgfSBjYXRjaCB7IHRocm93ICdBIHZhbGlkIGV4YWN0',
  'IEhUVFBTIG9yaWdpbiBpcyByZXF1aXJlZC4gTm8gZW52aXJvbm1lbnQgdmFyaWFibGVzIHdlcmUgY2hhbmdlZC4nIH0KICBpZiAoLW5vdCAoVGVzdC1QYXRoIC1MaXRlcmFsUGF0aCAkQ3JlZGVudGlhbFBhdGggLVBhdGhUeXBlIExlYWYpKSB7IHRocm93ICdFeGlzdGluZyBGb3VuZGVyIGNyZWRlbnRpYWwgaXMgbWlzc2luZy4gUHJvdmlzaW9uIGl0IHRocm91Z2ggdGhlIGF1dGhvcml6ZWQgRm91bmRlciBwcm9jZXNzIGZpcnN0LiBObyBlbnZpcm9ubWVudCB2YXJpYWJsZXMgd2VyZSBjaGFuZ2VkLicgfQogIGlmICgtbm90IChUZXN0LVBhdGggLUxpdGVyYWxQYXRoICRSZWdpc3RyeVBhdGggLVBhdGhUeXBlIExlYWYpKSB7IHRocm93ICdFeGlzdGluZyBGb3VuZGVyIGlkZW50aXR5IHJlZ2lzdHJ5IGlzIG1pc3NpbmcuIERvIG5vdCBhdXRvLWNyZWF0ZSBGb3VuZGVyIGF1dGhvcml0eS4gTm8gZW52aXJvbm1lbnQgdmFyaWFibGVzIHdlcmUgY2hhbmdlZC4nIH0KICAkZW52Ok1ZU1RJQ09TX0ZPVU5ERVJfQVVUSF9BTExPV0VEX09SSUdJTlMgPSAkT3JpZ2luLkdldExlZnRQYXJ0KFtVcmlQYXJ0aWFsXTo6QXV0aG9yaXR5KQogICRlbnY6TVlTVElDT1NfRk9V',
  'TkRFUl9BVVRIX1RSVVNURURfUFJPWFlfQUREUkVTU0VTID0gJzEyNy4wLjAuMScKICAkZW52Ok1ZU1RJQ09TX0ZPVU5ERVJfQ1JFREVOVElBTF9GSUxFID0gJENyZWRlbnRpYWxQYXRoCiAgJGVudjpNWVNUSUNPU19GT1VOREVSX0lERU5USVRZX1JFR0lTVFJZX0RCX1BBVEggPSAkUmVnaXN0cnlQYXRoCiAgJGVudjpNWVNUSUNPU19GT1VOREVSX0FVVEhfU0VTU0lPTl9EQl9QQVRIID0gJFNlc3Npb25QYXRoCiAgJGVudjpNWVNUSUNPU19GT1VOREVSX1NURVBfVVBfU0lHTklOR19LRVkgPSBfX1NJR05JTkdfS0VZX18KICAkZW52Ok1ZU1RJQ09TX0ZPVU5ERVJfU1RFUF9VUF9TRVJWSUNFX0tFWSA9IF9fU0VSVklDRV9LRVlfXwogICRlbnY6TVlTVElDT1NfRk9VTkRFUl9TVEVQX1VQX05PTkNFX0RCX1BBVEggPSAkTm9uY2VQYXRoCiAgV3JpdGUtSG9zdCAnW1JFQURZXSBGb3VuZGVyIEF1dGggbG9jYWwgZW52aXJvbm1lbnQgbG9hZGVkIGZvciB0aGlzIFBvd2VyU2hlbGwgc2Vzc2lvbi4nCiAgV3JpdGUtSG9zdCAnW05FWFRdIFJ1biBucG0gcnVuIGZvdW5kZXI6YXV0aDpjaGVjayAocmVhZC1vbmx5OyBkb2VzIG5vdCBzdGFydCBhIHNlcnZpY2UpLicKICBX',
  'cml0ZS1Ib3N0ICdbTk9URV0gWmFsbyBPQXV0aCByZW1haW5zIGRpc2FibGVkIHVudGlsIGFuIEhUVFBTIGNhbGxiYWNrIGhvc3RuYW1lIGFuZCBaYWxvIGFwcCBjcmVkZW50aWFscyBhcmUgY29uZmlndXJlZC4nCn0='
) -join ''
$Config = [System.Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($ConfigTemplateBase64))
$Config = $Config.Replace("__CREDENTIAL_PATH__", (Quote-PowerShellLiteral $CredentialPath))
$Config = $Config.Replace("__REGISTRY_PATH__", (Quote-PowerShellLiteral $RegistryPath))
$Config = $Config.Replace("__SESSION_PATH__", (Quote-PowerShellLiteral $SessionPath))
$Config = $Config.Replace("__NONCE_PATH__", (Quote-PowerShellLiteral $NoncePath))
$Config = $Config.Replace("__SIGNING_KEY__", (Quote-PowerShellLiteral $SigningKey))
$Config = $Config.Replace("__SERVICE_KEY__", (Quote-PowerShellLiteral $ServiceKey))
[System.IO.File]::WriteAllText($ConfigPath, $Config, [System.Text.UTF8Encoding]::new($false))
& icacls.exe $ConfigPath /inheritance:r /grant:r ("*" + $UserSid + ":F") "*S-1-5-18:F" | Out-Null
if ($LASTEXITCODE -ne 0) { Remove-Item -LiteralPath $ConfigPath -Force -ErrorAction SilentlyContinue; Stop-Setup "Could not protect generated key file. The file was removed." }
Write-Host ""
Write-Host "[PASS] Private local auth directories created and NTFS ACLs restricted."
Write-Host "[PASS] Two independent 256-bit step-up keys generated; values were not displayed."
Write-Host "[PASS] Local config written to .env.mysticos-auth.ps1 (Git-ignored)."
Write-Host "[BLOCKED] Founder Auth is not activated: no HTTPS origin or pre-provisioned Founder credential/registry."
Write-Host "[BLOCKED] Zalo OAuth is not configured: public HTTPS callback hostname and Zalo app credentials are required."
Write-Host "After an HTTPS local origin and authorized Founder credential/registry exist:"
Write-Host "  . .\.env.mysticos-auth.ps1"
Write-Host "  Enable-MysticOSFounderAuthLocal -AllowedOrigin https://localhost:5173"
Write-Host "  npm run founder:auth:check"
Write-Host "Do not paste or commit .env.mysticos-auth.ps1. No service was started."
