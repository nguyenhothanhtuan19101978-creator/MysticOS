# Static SPA Release Verification — 2026-11-24

## Scope

This record documents the Machine 2 verification of the static SPA public-asset release policy introduced in source commit `db707da434118e14bd8d713d08072ec29353595f`.

This is verification evidence only. It is **not** a production deployment approval, Caddy approval, hostname or ingress decision, SCM installation authorization, or production-activation authorization.

## Source audit

Machine 2 ran:

```powershell
npm run mysticos:ops:static-release-audit
```

Result: all seven source-policy checks passed:

- `typescriptAndViteBuild`
- `defaultDistOutput`
- `htmlApplicationEntry`
- `distIgnoredFromGit`
- `publicReleaseAssetAllowlist`
- `publicDirectoryAvailableForDev`
- `noCaddyDeploymentAutomation`

The audit explicitly reported:

- Artifact verification: not performed by the source audit itself.
- Deployment authorization: not granted.

## Regression test

Machine 2 ran:

```powershell
npx vitest run tools/ops/static-spa-release-audit.test.ts
```

Result: **1 test file passed; 7 tests passed**.

## Production build candidate

Machine 2 ran:

```powershell
npm run build -- --outDir dist-candidate
```

Result: TypeScript project build completed, Vite transformed 1,194 modules, and Vite reported `built in 1.21s`.

The build emitted a non-fatal chunk-size warning: some minified chunks exceed 500 kB. This warning is recorded for future bundle-size optimization; it did not prevent the build from completing.

The candidate output was written to `dist-candidate/`, not the existing `dist/` directory.

## Artifact inspection

Machine 2 inspected the candidate output after the build:

| Check | Observed result |
|---|---|
| `index.html` | Present |
| `assets/` | Present |
| `favicon.svg` | Present |
| `icons.svg` | Present |
| `evidence/` directory | Absent |
| Named internal evidence files searched | No matches |
| File count | 19 |
| Total bytes | 3,185,816 |

The evidence-file search covered these names:

- `MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt`
- `MCK-UI-REALITY-REFINEMENT-001-search.txt`
- `read-live-dashboard.mjs`

These observations support that the candidate artifact did not bulk-copy the public evidence directory and retained the two explicitly approved public SVG assets.

## SHA-256 manifest

The following SHA-256 values were reported by Machine 2 for the 19 candidate files:

| Relative path | SHA-256 |
|---|---|
| `favicon.svg` | `61BC9A161DE58248288E6905425D7180F0624C2865007B97D763FDAC12043A66` |
| `icons.svg` | `7CA2D67C9C3AEBF50CDC8709EE8AACF8CDB8CC7EA6325EA94939CAEF5DA1C53D` |
| `index.html` | `3E44F596F851E8323A426A8B9DBD7E52099A3C0F2C91FFE3922A0B4348A3455F` |
| `assets/App-8QwqKJ6C.js` | `69E20D746D9E7EFCDBA857543CBA16A7D579F97D6D4C31D3CA244685EFB3A354` |
| `assets/extends-B-TTYT8B.js` | `A6001DFFF0DB441C96A981FB5DEE99E4D9CECD69C3294E2EF2361F2D4799DF55` |
| `assets/FounderAuthenticationRuntime-C9fgY4Db.js` | `FBDEA248E678F970CACE5F346BF2D16E4E84C7CC75B8C51B0AD887116A456DC8` |
| `assets/index-5Wu1nD2I.js` | `4E8EC2EE4AD16A837AE57D438781787D3D8AF46E01B50BAD021311EA8BC9A6D3` |
| `assets/index-BXtR5iTu.css` | `8B8B5732E114EC1C337E88EF867B2E10F9B4CE9DC6646006F9D42862E89391AF` |
| `assets/MysticLivingReality3DScene-CryYuKBT.js` | `2D04454182CEA6367E13D96F659E7BD2CEE832196E4A8299FA631E79BA46F02F` |
| `assets/MysticOSApplicationBootstrap-8hax8RNO.css` | `279C202054F8F4303055D03D7DB660D5F89037E66FAE6831002C58DDEBAA77D2` |
| `assets/MysticOSApplicationBootstrap-BJhIqwZW.js` | `288FF68A7B2091CB6F9191FF162CC813437761116CB312A8F9796C33489ED92E` |
| `assets/MysticOSExcelCenter-D-IsjmGA.js` | `8C21AB0697ECFC7364D38C8A1CDEDE93AACC22B5277217F5A554484CEF1F6EC5` |
| `assets/MysticReality3DRenderer-CWhXs726.js` | `6093FF2DB2378281D9EE2C0EF990DAB4B36E6C1C3404253CEE2D991AA4376FA1` |
| `assets/OperationalAssignmentApplicationRuntime-CvUJHkrm.js` | `8BD13E8EC9F8A08395DEA411813FBF66A69687B0293856697E3F11FC9F061F79` |
| `assets/rolldown-runtime-aKtaBQYM.js` | `CB2FB01F2064EB36487466778D2FFC4C97AD86AF89BE1635209DE18F0B5B2236` |
| `assets/RuntimeProtocolConstitutionGuard-Dk46Ji9E.js` | `2EEB5C37C6694BDA1BFC32D529878C63A3A5FBF282E7F3AD31249AA6753192DD` |
| `assets/SpatialTempleShellSurface-C11joVBn.css` | `C6DA3FA2BB2DBF4D82CB69A50BBFFAAB4759CA4F19A222B62C77AFC1D68F6951` |
| `assets/SpatialTempleShellSurface-Cs5wgbt-.js` | `1B3656AF9298A9B524D63D7F1449D1145BD02A2B65D345DBE2A8AAF91C0E2E5B` |
| `assets/with-selector-CR10uUoP.js` | `77441FFAC32D2BA8C1023AF9F5DBA73664F7499AA0E75CCFED1AA3861F48A8D0` |

These hashes are the values reported by the Machine 2 PowerShell `Get-FileHash -Algorithm SHA256` inspection. The candidate artifact itself was not uploaded to the repository.

## Boundary and remaining work

- The candidate was built and inspected locally on Machine 2.
- The existing `dist/` directory was not targeted by this build command.
- No artifact was deployed or published.
- No Caddy configuration, DNS, ingress, firewall, router, Windows service, SCM registration, or production authority was changed.
- The source audit and focused regression test do not constitute a complete application acceptance test, security assessment, or production readiness approval.
- Production Caddy remains blocked pending the separate artifact pin, canonical hostname, ingress topology, and production health-contract decisions/evidence.
- The chunk-size warning remains an optimization item.

## Evidence provenance

The command outputs and file hashes in this document were supplied from the user's Machine 2 terminal session on 2026-11-24. This document records those observations; it does not claim that GitHub executed the build or independently recomputed the local artifact hashes.
