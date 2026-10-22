# Reality Proof: Windows local development

Status: local-only workflow. This is not production deployment approval.

## Safety boundaries

For a Windows-only local checkout, do not enable
`VITE_MYSTICOS_REALITY_PROOF_SERVER_BRIDGE` and do not expose ports 5173,
5174, or 5175 to the LAN. Do not use `npm run reality-proof:council-bridge`
for this local-only flow. Use Vite's existing development bridge, which stays
disabled unless both the server-side and frontend development flags are set.

## 1. Start the local app on loopback

In PowerShell Terminal A, from `ui/command-center`:

```powershell
$env:MYSTICOS_REALITY_TARGET_URL = "http://127.0.0.1:5173/"
$env:MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS = "127.0.0.1"
Remove-Item Env:VITE_MYSTICOS_REALITY_PROOF_SERVER_BRIDGE -ErrorAction SilentlyContinue
npm run dev -- --host 127.0.0.1 --port 5173
```

Keep this terminal running. Do not add `--host 0.0.0.0`.

## 2. Capture a local baseline candidate

In PowerShell Terminal B, also from `ui/command-center`:

```powershell
npm run reality-proof:capture-local-baseline -- "http://127.0.0.1:5173/"
```

The helper uses headless Chromium by default. If the PNG is black or differs
from the visible UI, retry once in headed mode from the same PowerShell window:

```powershell
$env:MYSTICOS_REALITY_PROOF_HEADLESS = "false"
npm run reality-proof:capture-local-baseline -- "http://127.0.0.1:5173/" "$env:LOCALAPPDATA\\MysticOS\\reality-proof\\local-baseline-headed-20261022.json"
Remove-Item Env:MYSTICOS_REALITY_PROOF_HEADLESS -ErrorAction SilentlyContinue
```

This launches a visible Playwright Chromium window for the capture, then closes
it when the evidence collection ends. Do not approve any candidate unless its
paired PNG visibly matches the intended UI.

The command accepts only loopback HTTP, refuses to overwrite existing files,
and saves both the JSON and exact Playwright screenshot outside the Git working
tree by default:

- `%LOCALAPPDATA%\MysticOS\reality-proof\local-baseline.json`
- `%LOCALAPPDATA%\MysticOS\reality-proof\local-baseline.png`

Open both outputs:

```powershell
notepad "$env:LOCALAPPDATA\MysticOS\reality-proof\local-baseline.json"
Start-Process "$env:LOCALAPPDATA\MysticOS\reality-proof\local-baseline.png"
```

The screenshot path defaults to the JSON path with the extension changed to
`.png`; an optional third command argument can override the PNG path. Confirm
that the JSON URL, title, text/headings, viewport, counts, signals, and proof
flags match the actual paired screenshot and approved UI. Review both files
before calculating a fingerprint. If either output already exists, use a new
JSON output path instead of overwriting a previous candidate.

Only after manually reviewing and approving the candidate, calculate its
target fingerprint:

```powershell
npm run reality-proof:fingerprint-target -- "$env:LOCALAPPDATA\MysticOS\reality-proof\local-baseline.json" "http://127.0.0.1:5173/"
```

This prints the candidate fingerprint; it does not configure or enable the
bridge by itself. Re-capture and review the baseline if the local app's expected
UI changes.

## 3. Next step (not performed automatically)

After the baseline has been reviewed, create a local RSA key pair and random
access token under `%LOCALAPPDATA%\MysticOS\reality-proof`, outside the
repository; use the private key only for `npm run reality-proof:verifier` and
the matching public key for the Vite bridge. Configure both services with the
same target, reviewed fingerprint, and token, and use a persistent local SQLite
nonce file in that directory.

For local dev only, the Vite server bridge requires
`MYSTICOS_REALITY_PROOF_DEV_BRIDGE=true`; the browser bundle separately
requires `VITE_MYSTICOS_REALITY_PROOF_DEV_BRIDGE=true`. These flags do not
enable the production bridge, but do not set them until the local verifier,
reviewed baseline, and key pair are configured. Never put the private key or
access token in a `VITE_*` variable or commit them.

No reverse proxy is needed while the app is bound to loopback for local
development. A future production deployment still needs an authenticated
reverse proxy or equivalent server-side session authorization and an approved
security configuration.
