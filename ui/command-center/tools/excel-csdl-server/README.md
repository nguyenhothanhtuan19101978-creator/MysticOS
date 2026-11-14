# MysticOS Excel CSDL Service

A read-only Node.js service for exact-match lookups in a server-side
`CSDL_MASTER.xlsx`. The browser never receives the workbook path or service
credential. The service binds to loopback and accepts requests only from an
explicitly trusted reverse proxy carrying a server-injected bearer token.

## Required environment

Configure these variables on the machine that can read the fixed workbook path:

- `MYSTICOS_EXCEL_CSDL_FILE`: absolute local or UNC path to `CSDL_MASTER.xlsx`.
- `MYSTICOS_EXCEL_CSDL_SHEET`: physical worksheet name in that workbook; defaults to `CSDL`.
- `MYSTICOS_EXCEL_CSDL_SERVICE_TOKEN`: random secret with at least 32 characters.
- `MYSTICOS_EXCEL_CSDL_TRUSTED_PROXY_ADDRESSES`: comma-separated exact IP addresses of the local reverse proxy; use `127.0.0.1` for a same-machine proxy.
- `MYSTICOS_EXCEL_CSDL_PORT`: optional TCP port; defaults to `5177`.

The service always binds to `127.0.0.1`. Do not expose port 5177 directly
to the LAN or internet. Configure the reverse proxy on the same host to
forward `/__mysticos/excel-csdl/lookup` to this service and inject
`Authorization: Bearer <service-token>`. The proxy must not accept that
credential from the browser; it must overwrite/remove any incoming
Authorization header before injecting its own secret.

For local Vite development, set the same token in
`MYSTICOS_EXCEL_CSDL_SERVICE_TOKEN`; Vite injects it on its server-side
proxy request only. Set `MYSTICOS_EXCEL_CSDL_PORT` if using a non-default
port. Do not prefix the token with `VITE_` and do not place it in frontend
source code.

Example PowerShell setup (replace the path and keep the generated token
private in the server's environment):

```powershell
$env:MYSTICOS_EXCEL_CSDL_FILE = "\\SERVER\SharedData\CSDL_MASTER.xlsx"
$env:MYSTICOS_EXCEL_CSDL_SHEET = "CSDL"
$env:MYSTICOS_EXCEL_CSDL_TRUSTED_PROXY_ADDRESSES = "127.0.0.1"
$env:MYSTICOS_EXCEL_CSDL_SERVICE_TOKEN = [Convert]::ToBase64String(
    [Security.Cryptography.RandomNumberGenerator]::GetBytes(48)
)
npm run excel-csdl:start
```

Start Vite in a second terminal with the same service token and port values
so its development proxy can authenticate to the service.

## API

`POST /__mysticos/excel-csdl/lookup`

The reverse proxy must add the bearer token. Request body:

```json
{
  "sheetName": "CSDL",
  "range": "$C$1:$N$343",
  "lookupValue": "NV001",
  "columnIndex": 3
}
```

The `sheetName` field is the logical Excel formula alias and must be
`CSDL`. The physical worksheet is selected only by server configuration.
The range is bounded A1 notation; lookup is exact-match and searches the
first column of that range. `columnIndex` is one-based, matching VLOOKUP.

Success response:

```json
{
  "found": true,
  "value": "example",
  "sourceRevision": "file-size:last-modified-time"
}
```

The reader caches the workbook in memory and reloads it when file size or
last-modified time changes. The source workbook is never written by this
service. A missing workbook, unreadable file, or missing configured sheet
fails closed with HTTP 503.

## Current integration boundary

`src/features/excel-center/csdlLookupClient.ts` exposes the same-origin
browser client. The formula engine must call it asynchronously for
cross-workbook references such as
`=IFERROR(VLOOKUP(L8,CSDL!$C$1:$N$343,3,0),"")`.
The formula engine integration is intentionally separate: do not convert
external lookups into cached static values or overwrite original formulas.
