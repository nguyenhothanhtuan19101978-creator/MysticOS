# MysticOS Excel encryption service

The service applies Office OOXML password encryption to the XLSX byte stream. It does not parse or re-serialize workbook sheets, so it avoids introducing a second spreadsheet editor into the ExcelJS workflow.

## One-time installation

From `ui/command-center`:

```powershell
npm install --prefix ./tools/excel-encryption-server
```

## Start the service

Generate a private token and use the same value in both terminals:

```powershell
$rng = [Security.Cryptography.RandomNumberGenerator]::Create()
$randomBytes = New-Object byte[] 32
$rng.GetBytes($randomBytes)
$rng.Dispose()
$token = -join ($randomBytes | ForEach-Object { $_.ToString("x2") })
$env:MYSTICOS_EXCEL_ENCRYPTION_SERVICE_TOKEN = $token
Write-Host "Service token: $token"
$env:MYSTICOS_EXCEL_ENCRYPTION_TRUSTED_PROXY_ADDRESSES = "127.0.0.1"
$env:MYSTICOS_EXCEL_ENCRYPTION_PORT = "5178"
npm run excel-encryption:start
```

In a second PowerShell terminal, set the same token before starting Vite:

```powershell
$env:MYSTICOS_EXCEL_ENCRYPTION_SERVICE_TOKEN = "PASTE_THE_GENERATED_TOKEN_HERE"
$env:MYSTICOS_EXCEL_ENCRYPTION_PORT = "5178"
npm run dev
```

The service binds only to loopback, requires the configured token and accepts requests only from the trusted proxy IP. Passwords and workbook bytes are processed in memory; the service does not write files, persist passwords, or log request bodies.

The browser sends password-protection requests to the same-origin Vite proxy. A production deployment must provide an equivalent same-origin reverse-proxy route to this service and inject the bearer token server-side. Do not expose port 5178 directly to the network or put the service token in browser code.

The service currently accepts workbooks up to 32 MiB. Password-protected files use the Office encryption container; keep the password separately when sharing the resulting file.
