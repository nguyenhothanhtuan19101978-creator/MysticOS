# Windows Operations Manager — Production Adapter Audit

**Status:** source inventory only; no production enablement approval.

This audit records what the current entry points prove from source. It does not provision credentials, activate authority, install services, or select public ingress.

## Current entry-point inventory

| Reserved service | Entry point | Bind contract observed | Configuration / operational observations |
|---|---|---|---|
| MysticOS-Caddy | Caddy v2.11.9 Windows AMD64 release artifact pinned; archive/binary hashes and Sigstore verification recorded below | Production executable identity and listener are not established | `productionArtifactPin` is PASS. The executable entry point/package script, production listener/configuration, canonical hostname, route approval and health contract remain unresolved. The localhost Caddy-to-Vite profile remains development-only. |
| MysticOS-FounderAuth | `tools/founder-auth-server/start.ts` | Fixed `FOUNDER_AUTH_BIND_HOST`; policy source defines loopback | Requires credential file path, identity registry DB, session DB, exact allowed origins, trusted proxy addresses. Step-up signing/service keys and nonce DB are an optional all-or-nothing capability. Shared loopback health routes are integrated before proxy checks. Readiness requires initialized stores/handler plus metadata-only confirmation that the credential path is a regular, bounded file; it never reads or parses credential bytes. Machine 2 synthetic-resource HTTP integration test passed (2/2), verifying ready with a temporary credential file and not_ready when absent. |
| MysticOS-ZaloAuth | `tools/zalo-auth-server/start.ts` | Fixed `ZALO_AUTH_BIND_HOST`; policy source defines loopback | Requires App ID/secret values passing local format validation, exact redirect URI, allowed origins and trusted proxy list. Persistent SQLite store and Windows ACL helper are present. Shared loopback health routes are integrated before trusted-proxy checks; readiness follows successful local config validation, SQLite schema initialization, OAuth client construction and any fully configured optional step-up initialization. It does not verify provider credentials remotely. Synthetic-config HTTP integration test passed on Machine 2 (1/1 file, 1/1 test). Optional service must remain absent unless genuine provider configuration and activation are separately approved. |
| MysticOS-RealityVerifier | `tools/reality-proof-verifier/start.ts` | Configurable host defaults to `127.0.0.1`; `assertLoopbackVerifierHost` rejects non-loopback | Requires target URL, allowed target hosts, private signing key, access token and persistent nonce DB. Two fixed HTTP paths are served; other paths return 404. Graceful close exists. Production trust/baseline approval is external and must not be inferred from startup. Shared loopback health routes are integrated. Machine 2's 22-file/145-test Reality Proof suite passed, including the synthetic-config child-process HTTP integration test for the actual entry point; it verifies live/ready, response redaction, protected-route authentication and exact route handling. |
| MysticOS-CouncilBridge | `tools/reality-proof-council-bridge/start.ts` | Configurable host defaults to `127.0.0.1`; `assertLoopbackBindHost` accepts only localhost/IPv4 127/8/IPv6 ::1 | Requires target URL, approved expected fingerprint, public key, access token and exact allowed browser origins. Optional verifier URL. Loopback bind policy is covered by focused unit tests. Shared health routes are integrated in the handler. Machine 2's 22-file/145-test Reality Proof suite passed, including the synthetic-config child-process HTTP integration test for the actual entry point; it verifies live/ready, response redaction, protected-route origin enforcement and exact route handling. |
| MysticOS-ExcelEncryption | `tools/excel-encryption-server/start.mjs` | Fixed `127.0.0.1`; default port 5178 | Requires a 32+ character service token and normalized trusted proxy IPs. Request body/file limits and bounded server settings exist. The existing loopback listener exposes `GET /_ops/live` and `GET /_ops/ready` through the shared health helper before proxy/bearer checks; readiness follows successful startup configuration validation and crypto-provider module loading. Shutdown closes connections after a timeout. |
| MysticOS-ExcelCsdl | `tools/excel-csdl-server/start.ts` | Fixed `127.0.0.1`; default port 5177 | Requires absolute workbook path, trusted proxy addresses and service token. Uses a workbook reader and bounded HTTP server settings. Startup opens the configured workbook and validates the configured worksheet before listening; the existing loopback listener exposes shared `/_ops/live` and `/_ops/ready` routes before trusted-proxy and bearer checks. Shutdown closes connections after a timeout. Machine 2 synthetic-workbook HTTP integration test passed (1/1), verifying live/ready and protected-route authentication. |

## Cross-cutting blockers before SCM integration

1. **Health/readiness contract — implementation in progress:** `docs/WINDOWS_SERVICE_HEALTH_CONTRACT.md` defines loopback-only `GET /_ops/live` and `GET /_ops/ready`, fixed redacted response bodies, service-specific readiness semantics, and test requirements. Shared helper `tools/service-health/LocalServiceHealth.ts` is integrated into Council Bridge, Reality Proof Verifier, and Excel Encryption. Machine 2 reported 20/20 test files and 143/143 tests passing after the Reality Proof Verifier integration. Excel Encryption integration and synthetic-credential HTTP child-process integration test are committed; Machine 2 reported 1/1 focused integration test passing (HTTP live/ready and protected-route authentication). Founder Auth health routes and metadata-only readiness gating are implemented; Machine 2 reported 1/1 focused test file and 2/2 tests passing. Zalo Auth health routes and local-initialization readiness gating are implemented; Machine 2 reported 1/1 focused test file and 1/1 test passing. Caddy health endpoints remain unimplemented. Excel CSDL health integration and its synthetic-workbook HTTP child-process test are committed; Machine 2 reported 1/1 focused test passing, including readiness only after opening the temporary workbook and `CSDL` worksheet. SCM `Running` must not be treated as application readiness.
2. **Council Bridge bind validation — committed and runtime-tested on Machine 2:** `HostPolicy.ts` accepts only `localhost`, IPv4 127/8, or IPv6 `::1`; `start.ts` validates the configured bind host before creating the listener. `HostPolicy.test.ts` covers accepted loopback and rejected LAN/public/wildcard/hostname cases. The test is included in `npm run test:reality-proof`. Machine 2 reported **19/19 test files and 124/124 tests passed**, including 17 Council Bridge host-policy tests and 7 verifier host-policy tests.
3. **Service manifest — implemented as staging inventory:** `config/windows-services.manifest.json` records all seven reserved IDs, source-backed entry points/default loopback ports, conditional dependencies, required/optional classification, environment-variable names only, data-root references and health-probe contracts. Caddy's v2.11.9 artifact identity is now pinned and independently verified; its production listener remains unresolved. Excel API source defaults are explicitly not production-approved fixed ports. Probe timeout/startup-grace/failure-threshold values remain null until separately reviewed. `scripts/validate-windows-service-manifest.mjs` performs read-only structural and source-consistency checks: declared environment-variable names must exactly match names found in each service's audited `sourceFiles`; entry points, bind hosts, default ports and port/bind environment-variable names are cross-checked against source. The validator also checks package scripts, dependencies, data-root references, loopback-only policy and fixed health schemas. The original 4/4 structural test baseline passed on Machine 2; the expanded 9-test source-aware suite is committed and awaits Machine 2 verification. Warnings now print to stdout so PowerShell does not misclassify expected warnings as native-command errors. No service is contacted or started.
4. **Secrets and identities:** Operations Manager must not generate, print, copy into command-line arguments, or provision Founder/Zalo/Reality Proof secrets. Per-service ACL and secret delivery must be designed before installation.
5. **Caddy artifact and routes:** the Caddy v2.11.9 Windows AMD64 release artifact and its archive/binary hashes are now pinned; the signed checksum manifest and Sigstore verification are recorded below. Production executable identity, deployment configuration/listener, canonical hostname, route approvals and Caddy health contract remain unresolved. The selected managed-tunnel/protected-edge direction has not been activated or provisioned.
6. **Production-only Vite handlers:** Council code-evidence and Council reality-inspection currently live in Vite `configureServer` middleware. A static SPA build does not host them. Determine whether each is required in production, then migrate only approved capabilities into independently tested services.
7. **Excel Encryption proxy credential:** the development proxy currently injects a service token from process environment. Production needs a protected service environment and an explicitly reviewed edge route; never expose that token to the frontend.
8. **Service wrapper and account:** WinSW 2.15.0 and Caddy 2.11.9 release artifacts are pinned. This does not complete production service integration: Caddy executable identity/launch contract, service-specific XML, production ACLs, startup dependencies, restart policy, log rotation and rollback remain open.

## Safe implementation order

1. [COMMITTED — Machine 2 test passed: 19/19 files, 124/124 tests] Add loopback bind validation and focused tests to the Council Bridge.
2. [SPECIFIED] Define the local health/readiness protocol and per-service semantics in `docs/WINDOWS_SERVICE_HEALTH_CONTRACT.md`.
3. [COMMITTED — Council Bridge verified on Machine 2; Verifier pending] Add shared loopback-only health helper and focused tests; integrate into Council Bridge and Reality Proof Verifier.
4. Add health probes to remaining entry points without exposing secrets or opening remote listeners; test each service independently. Excel CSDL's focused Machine 2 HTTP integration test is now passing.
5. [COMMITTED — Machine 2 baseline 4/4 passed] Add the declarative staging manifest and read-only structural validation.
6. [COMMITTED — Machine 2 verified] Cross-check manifest source files, exact environment-variable names, entry points, bind hosts and default ports; expanded source-drift and malformed-metadata tests passed (9/9).
7. Only after separate explicit approval may an elevated WinSW/SCM installer be designed with dry-run/plan output and rollback. Do not invoke it during preflight.

## Explicit non-actions

This audit does not install/start/stop services, download binaries, create service accounts, change DNS/router/firewall, expose ports, provision Founder identity, approve Reality Proof trust, activate Zalo, or enable production authority. No GitHub Actions workflow is to be run.


## Read-only Supervisor inventory — first phase

- Added `npm run mysticos:ops:inventory` using the existing Operations Manager PowerShell entry point.
- The inventory reports SCM state/start mode, service PID, process presence/name, and TCP listeners owned by each managed service PID.
- It does not read executable paths, command lines, process environment, credentials, or file contents.
- Listener discovery is local observation only; it does not connect to listeners or issue HTTP requests.
- Listener scope is classified as LOOPBACK, WILDCARD, or NON_LOOPBACK_OR_UNCLASSIFIED. A wildcard/non-loopback listener is evidence to investigate, not an automatic remediation trigger.
- Missing `Get-NetTCPConnection`, inaccessible process metadata, or failed CIM queries are reported as unsupported/unknown rather than treated as healthy.
- No process/listener observations are converted into application readiness. HTTP probes remain a separate phase requiring an explicit runtime endpoint source and reviewed timing policy.
- Machine 2 verification pending. This action does not install, start, stop, restart, or reconfigure services and does not modify firewall, DNS, routing, or ingress.


## Independent Node process inventory — second phase

- Added the explicit read-only action `NodeInventory` to inspect `node.exe` process IDs/names and TCP LISTEN endpoints owned by those PIDs.
- It does not inspect command lines, executable paths, process environment, parent process, credentials, or file contents.
- It does not signal, start, stop, or modify processes and does not connect to listeners.
- Every discovered Node listener is labeled `attribution=UNKNOWN`; process name and port alone do not establish that it belongs to MysticOS or to a particular service.
- Listener scope is classified as LOOPBACK, WILDCARD, or NON_LOOPBACK_OR_UNCLASSIFIED for operator review only.
- Machine 2 runtime verification pending. This diagnostic does not establish application health or authorize service activation.

## Manifest-driven automatic health checks and continuous monitor — source implementation

- `npm run mysticos:ops:health` runs a one-shot manifest-driven health scan; the operator does not supply individual ports or timeouts.
- `npm run mysticos:ops:monitor` starts a foreground continuous monitor. It repeats the same scan every 30 seconds; press Ctrl+C to stop. This is not yet a Windows service or scheduled task and does not start automatically at Windows boot.
- The manifest defines a 2000 ms timeout for each HTTP request and a 30-second continuous-monitor interval. Startup grace and failure threshold remain unset because there is no automatic restart policy.
- Before probing, the script validates manifest identity, staging-only status, loopback-only policy and non-authorized production posture. A service is eligible only when its health contract is implemented, its manifest source-default bind host is `127.0.0.1`, its port is valid, and the fixed health paths are present.
- Before HTTP requests, the scan reads the TCP LISTEN table once and requires a listener on the manifest port. Every listener on that port must parse as loopback; wildcard, LAN, public, or unclassified listeners block the request. Missing listeners are reported without sending HTTP.
- It sends only unauthenticated GET requests to `/_ops/live` and `/_ops/ready`. Redirects and system proxy use are disabled; response bodies are capped at 256 bytes; exact status, content type, `Cache-Control: no-store`, and body are checked, including the exact 503 not-ready response.
- Caddy remains ineligible for automatic health checks because its production listener and health contract are not established. The verified v2.11.9 artifact pin does not make the service eligible. Optional Zalo absence is reported without blocking required-service health.
- The scan uses manifest source-default ports only. It does not inspect service process environments; runtime port overrides may cause a source-default endpoint to appear absent. Such a result does not prove that the service is stopped.
- A health pass proves only that the endpoint at the checked loopback port returned the fixed health contract. It does not identify the owning PID/application, prove runtime configuration parity, establish business health, approve trust, or grant authority. Endpoint identity remains unverified.
- SCM state is reported separately by the one-shot `Health` action. If no MysticOS service is registered in SCM, `Health` remains blocked even if a standalone endpoint passes; a standalone Node process is never automatically adopted as a managed service.
- `Monitor` repeats the same read-only scan until Ctrl+C. It reports each cycle but never restarts, starts, stops, signals or reconfigures a service. It is currently a foreground process, not an installed Windows service or boot-time scheduled task.
- Machine 2 runtime verification of the automatic actions is pending. No GitHub Actions workflow, service installation, production activation, DNS/router/firewall change, public ingress, or authority change is performed.


## Activation readiness report — read-only engineering gate

- `npm run mysticos:ops:readiness` reports source-level activation gates for all seven reserved service IDs.
- It reuses the staging-manifest validator and checks only declared source identity, loopback endpoint metadata, health-contract metadata, dependency declarations, and the explicit activation/authorization posture.
- The report never reads process environments, secret values, credential files, Founder identity/session databases, workbook contents, service command lines, or listener state. It does not contact listeners.
- A source-level PASS is not runtime readiness. Secure runtime configuration, data-root existence/ACLs, provider/trust approval, ingress/routes, service identity, and separate activation authorization remain independent gates.
- Every service remains BLOCKED while the manifest is `staging-inventory-not-installable`, `installAuthorized=false`, and `productionActivationAuthorized=false`. The report cannot change these fields or authorize installation.
- Machine 2 must run the focused readiness and manifest tests after syncing `main`. No GitHub Actions workflow is to be run.


## Caddy production-edge audit — read-only

- `npm run mysticos:ops:caddy-audit` checks the tracked staging manifest, local HTTPS setup script, package metadata, and Windows Operations Manager design document.
- The audit distinguishes the local development Caddy-to-Vite profile (`https://localhost:5173` to `127.0.0.1:5174`, loopback-only, production-refusing) from a production HTTPS edge.
- It reports independent gates for the pinned Caddy artifact, production executable identity, local-profile isolation, package lifecycle, canonical hostname, ingress topology, production route inventory, reviewed-static-SPA-only policy, explicit DENY / DO NOT ROUTE disposition on every mapped API row, and Caddy health contract.
- It does not inspect or create the ignored local Caddyfile, binaries, certificates, private keys, credentials, runtime environments, processes, or listeners. It executes no Caddy command and makes no network or machine changes.

- The route-policy gates read only the tracked inventory: every `/__mysticos/` table row must end in `DENY` or `DO NOT ROUTE`, and the inventory must limit serving to the reviewed static SPA artifact. This remains a documentation consistency check, not validation of an actual Caddyfile, live proxy behavior, or production allowlist.
- A local-profile PASS is not a production Caddy PASS. The artifact pin now passes independently; production remains blocked while executable identity/launch contract, canonical hostname, actual listener/configuration and Caddy health contract remain unresolved. The route inventory remains deny-by-default and no production API route is approved. The selected managed-tunnel/protected-edge architecture is not evidence that a tunnel or ingress has been deployed.
- The audit is informational and cannot authorize SCM installation or production activation.



## Static SPA release source contract — artifact verification pending

- Added `npm run mysticos:ops:static-release-audit` and focused tests in `tools/ops/static-spa-release-audit.test.ts`.
- The read-only checker verifies the tracked TypeScript + Vite build command, default `dist/` output (no custom `build.outDir`), SPA HTML entry, Git ignore rule, and absence of a Caddy deployment/install package script.
- The contract is documented in `docs/STATIC_SPA_RELEASE_CONTRACT.md`. The local Vite server and preview proxy are development/operator tooling and must not be used as the production edge.
- A source-contract PASS explicitly leaves `artifactVerified=false` and `deploymentAuthorized=false`. It does not run a build, inspect `dist/`, hash artifacts, inspect ACLs, copy files, select a release directory, execute Caddy, or deploy.
- Before release, a separately reviewed build must record source commit/toolchain, enumerate static output, verify hashes, review fallback/cache behavior, establish a protected read-only release directory, and preserve rollback. No release destination or deployment authorization is selected here.

## Production API route inventory — source mapping complete, approval pending

- `docs/PRODUCTION_API_ROUTE_INVENTORY.md` records the source-backed browser candidates, internal-only service routes, Vite-only development middleware, request-size bounds where implemented, authentication controls, cache/data behavior and edge disposition.
- Inventory status is explicitly **inventory-only; no production routes approved**. Every API and health endpoint remains denied at the production edge until individually reviewed and approved.
- The Caddy edge audit now validates the presence and explicit unapproved status of this structured inventory. Passing the inventory-evidence gate does not pass overall Caddy readiness or authorize any route.
- Routes that exist only in Vite `configureServer` are not available from a static SPA deployment and are marked DO NOT ROUTE.

## Independent production API route inventory validation — source implementation

- Added `npm run mysticos:ops:routes:check` and focused tests in `tools/ops/production-api-route-inventory.test.ts`.
- The validator reads only `docs/PRODUCTION_API_ROUTE_INVENTORY.md`; it checks the browser, internal service-to-service, and development-only route tables for required columns, route/method shape, owner, explicit DENY / DO NOT ROUTE disposition, minimum source-mapped inventory coverage, and duplicate route/method entries.
- It separately checks the inventory-only/no-approval statement, deny-by-default policy text, and loopback-only health endpoint documentation.
- This is a structural documentation validator, not a live proxy test, source-code route discovery engine, penetration test, or route approval. It does not create Caddy configuration, contact services, inspect credentials, or change runtime/network state.
- A PASS means the documented inventory satisfies these structural controls only. Every route remains unapproved and denied until separately reviewed.

## Production API route source-map validation — read-only

- Added `npm run mysticos:ops:routes:source-check` and focused tests in `tools/ops/production-api-route-source-map.test.ts`.
- The checker reads only the 9 explicitly mapped tracked source files  and verifies 20 known route declarations: browser-facing, internal service-to-service, and Vite-only development routes.
- It checks the exact route constants or fixed path-construction expressions used by each mapped owner. A missing source file or missing mapped declaration blocks the check.
- This is a bounded source-map consistency check, not an exhaustive repository-wide route discovery engine, method/authentication audit, live proxy test, penetration test, or route approval. New route declarations outside the mapped source locations still require separate source review.
- It does not read runtime configuration, credentials, secrets, process state, workbook/identity data, or listeners, and performs no network, service, DNS, firewall, ingress, or authority changes. Every route remains unapproved and denied.

## Production API method and local health contract validation — read-only

- Added `npm run mysticos:ops:routes:method-check` and focused tests in `tools/ops/production-api-method-contract.test.ts`.
- The checker compares the declared methods for all 20 inventory routes against explicit, bounded handler-source evidence. Reality Verifier method guards are checked in its shared Node handler, where the fixed `/challenge` and `/attest` paths are dispatched.
- It also checks the six Node health-handler integrations, the fixed `GET /_ops/live` and `GET /_ops/ready` loopback-only contract, and the six Node service manifest entries for `127.0.0.1` listener binding and matching health paths.
- This is a bounded consistency check, not exhaustive route discovery, dynamic call-graph analysis, live proxy testing, penetration testing, or production route approval. It does not prove every middleware path is reachable only by the intended caller or establish a production edge allowlist.
- It reads only the route inventory, explicitly mapped tracked source files, local health contract and service manifest. It does not inspect runtime configuration, credentials, secrets, identity/workbook data, processes or listeners, and makes no network, service, DNS, firewall, ingress or authority changes. Every production API route remains denied pending separate approval.

## WinSW auth-service adapter candidate — 2026-12-28

The M2 auth-service wrapper candidate is now pinned in `config/windows-services.manifest.json` and covered by the manifest validator/tests:

- WinSW v2.15.0, signed release commit `944f999`.
- Official release NuGet package `WinSW.2.15.0.nupkg`, SHA-256 `98e240169dcfe1a918fb19c0aa31e8eecef32c0df09d7a7112cc2b349ce8d09e`.
- Package path `lib/net462-full/WinSW.NET462.exe`; x64 deployment; target .NET Framework 4.6.2.
- Scope restricted to `MysticOS-FounderAuth` and `MysticOS-ZaloAuth`.
- Account binding must use WinSW's interactive `install /p` flow; credentials must not be embedded in XML. The manifest remains `staging-inventory-not-installable`, `installAuthorized=false`, and `productionActivationAuthorized=false`.

The self-contained `WinSW-x64.exe` asset is explicitly excluded because its upstream project target is `net8.0-windows`; .NET 8 reached end of support 2026-11-10. The .NET Framework binary is selected to avoid introducing a .NET 10 host onto M2 while the published .NET 10 OS support matrix still omits Windows 11 26H2.

Validation required before staging:
1. Verify M2's `HKLM:\SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full\Release` is at least `533320` (4.8.1 or later).
2. Download only the pinned official NuGet package to a controlled staging directory; verify package SHA-256 before extraction.
3. Verify the extracted `WinSW.NET462.exe` Authenticode signature, file version, and hash. Do not execute it during the read-only audit.
4. Implement the production ESM build for Founder/Zalo; the current npm scripts use `tsx` from devDependencies and are not the production command.
5. Implement and test a secret bootstrap that does not expose values in WinSW XML, environment files, arguments or logs.
6. Produce separate XML definitions and exercise graceful Ctrl+C shutdown, timeout handling and bounded independent SCM recovery in isolated staging.
7. Only after those gates and explicit account/ACL provisioning approval may an installer with plan output and rollback be considered.

No WinSW package was downloaded or executed, no service XML was installed, and no Windows service/account/secret/data path/ACL/runtime was changed. This pin is a candidate for isolated staging, not a production acceptance or installation authorization.


## WinSW 2.15.0 package and Node ESM verification — 2026-12-28

The isolated M2 operator verification completed the non-installing package and Node artifact checks:

- Official WinSW NUPKG SHA-256 matched the pinned release digest: `98e240169dcfe1a918fb19c0aa31e8eecef32c0df09d7a7112cc2b349ce8d09e`.
- `lib/net462-full/WinSW.NET462.exe` exists; file version `2.15.0.0`; product version `2.15.0+944f999ca21ead4f0268f2934c6a704701565bba`.
- Extracted executable Authenticode status is `NotSigned` (no signer certificate). The upstream GitHub release marks commit `944f999` verified/signed and publishes the matching package checksum. The checksum match verifies the package against the pinned release asset, not an Authenticode publisher signature on the EXE.
- Founder and Zalo TypeScript entrypoints compiled to ESM; both passed `node --check`. The emitted tree contained 28 JavaScript files and the import-closure scan found zero external runtime imports.
- Both emitted entrypoints passed isolated runtime readiness checks using synthetic credentials and temporary SQLite data. This is not an SCM service-session or production acceptance.

**Still blocked:** WinSW Ctrl+C delivery and graceful Node/SQLite shutdown under SCM have not been tested. WinSW v2 documentation says it waits 15 seconds by default after attempting Ctrl+C before forced termination. The test harness's SIGTERM cleanup is not equivalent evidence. No WinSW command was executed, no service was installed, and no service account, secret, XML, ACL or production runtime was changed. Keep `installAuthorized=false` and `productionActivationAuthorized=false`.


## WinSW 2.15.0 isolated SCM stop acceptance — 2026-12-28

A temporary, isolated Windows service-session probe was executed under separate authorization. Results below apply only to WinSW/Node process-control mechanics:

- Graceful path: **PASS**, WINSW_CTRL_C_GRACEFUL=PASS, elapsed **1.02 s**. Node handled Ctrl+C, closed its HTTP listener, and exited cleanly.
- Timeout path: **PASS**, corrected retry waited for the Node READY marker before SCM stop. Node logged SIGINT_RECEIVED and SIGINT_INTENTIONALLY_IGNORED; WinSW logged Process <pid> terminated and Finished. XML used <stoptimeout>5sec</stoptimeout>; measured stop was **5.55 s**.
- Retry service was uninstalled successfully; the child PID was absent. The retry logs were retained under C:\ProgramData\MysticOS-WinSW-Probe-268f70f891d7\retry-de3a1954.
- The first timeout attempt was inconclusive because stop was requested before the Node READY marker; its empty Node log is excluded from acceptance. The first probe folder remains on disk for evidence; an earlier read-only diagnostic found no service or matching process for that original probe.

This closes the isolated WinSW Ctrl+C/graceful/timeout mechanics gate. It does not close production deployment gates: no Founder/Zalo dedicated service account, secret bootstrap, service-specific XML, ACL, production database, OAuth, or production linking behavior was exercised. Do not infer SQLite shutdown/restore acceptance from the HTTP-only probe. Keep the manifest staging-only with installAuthorized=false and productionActivationAuthorized=false.


## Per-service DPAPI bootstrap candidate — 2026-12-28

Detailed specification: `docs/WINDOWS_SERVICE_SECRET_BOOTSTRAP_DESIGN.md`.

Recommended (not approved/implemented): a small .NET Framework console bootstrap host is WinSW's direct child, unprotects its own LocalMachine-DPAPI payload under the dedicated local service account, and launches the Node ESM child with a minimal allowlisted environment. Founder and Zalo have separate payload files and directories. The Founder verifier file and SQLite data remain separate ACL-protected data objects; the payload does not contain the original Founder credential or database content.

Security constraint: Microsoft defines LocalMachine DPAPI as machine-scoped and permits any process on that computer to unprotect the blob. Per-service NTFS DACLs are therefore mandatory and must deny the other service identity and ordinary users. SYSTEM and local Administrators are explicitly trusted recovery principals. CurrentUser DPAPI remains unselected pending service-profile and password-rotation tests.

Process-lifecycle constraint — corrected candidate: retain parent-first (`<stopparentprocessfirst>true</stopparentprocessfirst>`) for the host and Node attached to the same console. The v3.1 child-first probe terminated a console-associated descendant before Node; WinSW then failed to attach to Node's console and force-terminated it without SIGINT. The host deferral marker is written to WinSW stdout `.out.log`, not the wrapper debug log. The corrected parent-first nested SCM/SQLite test remains pending; direct WinSW→Node mechanics do not prove the nested tree.

No host source, DPAPI payload, service account, secret, ACL, XML, or production runtime was created or changed. Manifest remains staging-inventory-only with both authorization flags false.


## Nested process-tree signal ordering — correction from M2 evidence — 2026-12-28

Do not use the earlier child-first recommendation. The M2 v3.1 probe explicitly contained `<stopparentprocessfirst>false</stopparentprocessfirst>` but WinSW stopped an enumerated console-associated descendant before Node PID 2356. Node's subsequent attach attempt failed with "No process is on the other end of the pipe"; no Node SIGINT or SQLite close marker was recorded. The revised v3.2 candidate uses parent-first ordering and reads the host deferral marker from the service stdout log. Acceptance remains open until the corrected test passes graceful HTTP/SQLite shutdown, timeout force termination, service uninstall, and no-orphan checks.


## Nested WinSW → bootstrap host → Node SCM acceptance — 2026-12-28

**Status: PASS for isolated process-tree mechanics; production identity/ACL acceptance remains NOT VERIFIED.** The v3.3 M2 isolated SCM test ran under `NT AUTHORITY\LocalService` only.

- Graceful Ctrl+C path: SCM reached `Stopped`; elapsed 1.33 s; `Graceful_SQLITE_RECOVERY=PASS`; exact temporary service uninstall passed.
- Ignored-SIGINT timeout path: SCM reached `Stopped`; elapsed 5.87 s; Node intentionally ignored SIGINT; WinSW force-terminated the nested process tree; `Timeout_SQLITE_RECOVERY=PASS`; exact temporary service uninstall passed.
- Aggregate markers: `NESTED_SCM_GRACEFUL_SQLITE_CLOSE=PASS`, `NESTED_SCM_TIMEOUT_FORCE_KILL=PASS`, `NESTED_SCM_NO_ORPHAN_PROCESS=PASS`, `NESTED_SCM_ALL_TESTS=PASS`.
- v3.2 timeout evidence independently reconciled: Node emitted `APP_SECRET_CHECK=PASS`, `PARENT_SENTINEL=ABSENT`, `SIGINT_RECEIVED`, `SIGINT_IGNORED`; WinSW terminated host and Node; SQLite recovery passed. The exact stopped v3.2 test service was uninstalled and its evidence retained.

This supersedes the earlier pending nested SCM status in §12.10: parent-first ordering is now accepted for the isolated test topology. It does not establish behavior under the actual Founder/Zalo dedicated local service accounts or validate service-SID DACL isolation, genuine secrets, production data ACLs, or production activation. No production resources were modified; manifest authorization flags remain false.

## Dedicated Founder/Zalo service-account provisioning boundary — 2026-12-28

M2 operator-approved provisioning has now created two independent local service identities and granted their service-logon rights:

- Founder: `MysticOSFounderSvc`, SID `S-1-5-21-3057113196-2164262938-3280137893-1022`, enabled, not a local Administrator; `SeServiceLogonRight` grant PASS.
- Zalo: `MysticOSZaloSvc`, SID `S-1-5-21-3057113196-2164262938-3280137893-1023`, enabled, not a local Administrator; `SeServiceLogonRight` grant PASS.

The operator separately authorized temporary SCM DACL probes using synthetic data and exact cleanup. The initial PowerShell probe submission failed during parsing at the cleanup string interpolation `"$serviceName:..."`; it therefore did not install or start either probe service. No dedicated-account SID or DACL assertion has passed yet.

Before execution, correct the cleanup interpolation, place reports beneath the corresponding role-writable result directories, and quote path-bearing service arguments containing spaces. The probe must verify actual token SID, own payload read/no-write, opposite payload denial, Founder private credential/session/nonce isolation, Zalo DB/WAL/SHM access, and Zalo read-only access to the synthetic Founder registry.

The prior nested SCM lifecycle acceptance remains valid only for `NT AUTHORITY\LocalService`; do not attribute it to these dedicated accounts. No production service, real secret, production ACL/database, or Caddy/Vite process was changed by the account/probe preparation. Keep manifest flags `installAuthorized=false` and `productionActivationAuthorized=false`.

## M2 dedicated-account SCM/DACL probe result — 2026-12-29

The previously NOT RUN dedicated-account synthetic probe has now executed successfully on M2:

| Acceptance | Result |
|---|---|
| Founder service-token SID | `S-1-5-21-3057113196-2164262938-3280137893-1022` — PASS |
| Founder synthetic access assertions | `Founder_TOKEN_AND_DACL=PASS`, `OVERALL=PASS` |
| Zalo service-token SID | `S-1-5-21-3057113196-2164262938-3280137893-1023` — PASS |
| Zalo synthetic access assertions | `Zalo_TOKEN_AND_DACL=PASS`, `OVERALL=PASS` |
| Aggregate | `SYNTHETIC_DACL_PROBE=PASS` |
| Exact temporary service removal | Both Founder and Zalo `_REMOVED=PASS` |

The test was limited to synthetic fixtures and the two approved temporary SCM services. It verifies the tested token identities and filesystem ACL matrix, including cross-payload isolation, Founder-private fixture isolation, Zalo DB/WAL/SHM fixture isolation, and Zalo read-only access to the Founder identity registry.

Retained evidence: `C:\ProgramData\MysticOS Synthetic DACL Probe e3be2bdbcbd84be0a895c460d0f407be`.

The provided result does not separately establish process-tree/orphan absence, DPAPI unprotection of real payloads, SQLite engine/recovery behavior, or production SCM operation. Both temporary services were removed from SCM. Production service installation and activation remain unauthorized; manifest flags remain false.

## M2 read-only synthetic probe cleanup verification — 2026-12-29

The operator subsequently completed the missing read-only cleanup audit:

- Both role reports were re-read and independently matched their expected token SIDs.
- Both reports contain `OVERALL=PASS` and zero `=FAIL` lines.
- `PROBE_SERVICES_ABSENT=PASS`: the exact Founder and Zalo temporary probe service names are absent from SCM.
- `PROBE_PROCESS_ABSENT=PASS`: no matching probe process remains associated with the retained evidence root; no process candidate had an unverified identity.

This supersedes the earlier note that process-tree/orphan absence was not separately established. The synthetic service-account SID/DACL acceptance and exact temporary service/process cleanup are now **PASS**. The probe was not rerun during this audit.

Production SCM operation, production DPAPI payload delivery, real SQLite recovery, and production secret/data ACLs are not covered by these results. Production install and activation remain unauthorized.


## M2 Caddy v2.11.9 release artifact verification — 2026-12-29

**Result: `productionArtifactPin=PASS`; overall production Caddy edge remains BLOCKED.** The following evidence was supplied from the Machine 2 artifact-verification run and is now pinned in `config/windows-services.manifest.json`.

### Release and binary identity

- Release: Caddy **v2.11.9**, published 2026-11-05; Windows AMD64 archive `caddy_2.11.9_windows_amd64.zip`, 18,384,117 bytes.
- Release asset: https://github.com/caddyserver/caddy/releases/download/v2.11.9/caddy_2.11.9_windows_amd64.zip
- Archive SHA-256: `AD93112D335EE687100C4C9F11BCED16CA590377976B7FE7883882B9E797E472`.
- Signed checksum-manifest SHA-512 for the archive: `98753D5D42650383D00619AC70917A217141F9E92314185BF6C1B8B439CFCFDF8393DA0EBB4675C8CB3B23D29A19AABE99DC5ACA64FA1BFC3A1BA22509B06871`.
- Extracted `caddy.exe`: 52,010,496 bytes; SHA-256 `2622E239C79DF700B0EB92CBD950D1EDEE365E155A7859F358F0E55F002DF591`.
- `caddy.exe version` output: `v2.11.9 h1:bhZtcRKQOq0fuLvEgCdPYvUxXyGn9kzjG4lh2332DTE=`.

### Signature verification

- Signed manifest: `caddy_2.11.9_checksums.txt`; the manifest's archive SHA-512 matched the independently computed archive SHA-512.
- Sigstore verification used Cosign **v3.1.7**; `cosign verify-blob` returned `Verified OK` with exit code 0.
- Certificate identity: `https://github.com/caddyserver/caddy/.github/workflows/release.yml@refs/tags/v2.11.9`.
- OIDC issuer: `https://token.actions.githubusercontent.com`.
- Operator markers: `M2_CADDY_MANIFEST_SIGSTORE_VERIFY=PASS`, `M2_CADDY_ARCHIVE_SIGNED_HASH=PASS`, and `M2_CADDY_ARCHIVE_CONTENT_AUDIT=PASS`.

### Independent gate and publication result

- `productionArtifactPin`: **PASS**.
- `productionExecutableIdentity`: **BLOCKED**; manifest `runtime`, `entryPoint`, and `packageScript` remain null.
- Caddy listener bind host/port remain null; the Caddy health probe remains unsupported.
- Canonical production hostname and production edge configuration remain unresolved. The chosen managed-tunnel/protected-edge direction is not deployment approval. Production API routes remain unapproved and denied by the inventory policy.
- M2 local gates for the three-file source change: Prettier **PASS**, ESLint **PASS**, TypeScript `tsc -b` **PASS**, and targeted Vitest **2 files / 19 tests PASS**.
- Original local commit `e5ee59fd26abc609302b0e4a8ba57d1a1a06ef6f` was replayed on remote parent `ed257cf2afffeef86ab6661bb57071d9f54ba51e` as `acbb0aaf118d4e49832565deb05decb18336040b`. The Caddy service object was verified identical to the original commit; non-Caddy manifest content matched remote (including WinSW 2.15.0); the push succeeded and the remote `main` HEAD was read back as the published commit.
- This is artifact identity/provenance evidence only. It is not evidence of a production Caddy service, deployed Caddyfile, public hostname, tunnel agent, live listener, or approved API route.

### Explicit non-actions and remaining boundary

No Caddy production service was installed or started by this artifact-pin task. No Caddy service identity/XML, production listener, Caddyfile, tunnel agent, DNS, router/firewall rule, public ingress, certificate/key, production ACL, secret or activation flag was provisioned or changed. No production route was approved. Keep `installAuthorized=false` and `productionActivationAuthorized=false`; do not add a separate Caddy health port without a separately reviewed contract.

This checkpoint concerns the `MysticOS-Caddy` Windows Operations Manager staging-manifest artifact gate. It does not replace or promote the earlier isolated Caddy ingress-orchestrator reuse/spawn runtime tests into full Bootstrap/Vite production acceptance.
