# Windows Operations Manager — Production Adapter Audit

**Status:** source inventory only; no production enablement approval.

This audit records what the current entry points prove from source. It does not provision credentials, activate authority, install services, or select public ingress.

## Current entry-point inventory

| Reserved service | Entry point | Bind contract observed | Configuration / operational observations |
|---|---|---|---|
| MysticOS-Caddy | Not yet identified as a pinned production artifact/configuration | Not established by this audit | Must be separately pinned, checksum/signature verified, and given an explicit route allowlist. The existing localhost Caddy-to-Vite profile remains development-only. |
| MysticOS-FounderAuth | `tools/founder-auth-server/start.ts` | Fixed `FOUNDER_AUTH_BIND_HOST`; policy source defines loopback | Requires credential file path, identity registry DB, session DB, exact allowed origins, trusted proxy addresses. Step-up signing/service keys and nonce DB are an optional all-or-nothing capability. Shared loopback health routes are integrated before proxy checks. Readiness requires initialized stores/handler plus metadata-only confirmation that the credential path is a regular, bounded file; it never reads or parses credential bytes. Machine 2 synthetic-resource HTTP integration test passed (2/2), verifying ready with a temporary credential file and not_ready when absent. |
| MysticOS-ZaloAuth | `tools/zalo-auth-server/start.ts` | Fixed `ZALO_AUTH_BIND_HOST`; policy source defines loopback | Requires App ID/secret values passing local format validation, exact redirect URI, allowed origins and trusted proxy list. Persistent SQLite store and Windows ACL helper are present. Shared loopback health routes are integrated before trusted-proxy checks; readiness follows successful local config validation, SQLite schema initialization, OAuth client construction and any fully configured optional step-up initialization. It does not verify provider credentials remotely. Synthetic-config HTTP integration test passed on Machine 2 (1/1 file, 1/1 test). Optional service must remain absent unless genuine provider configuration and activation are separately approved. |
| MysticOS-RealityVerifier | `tools/reality-proof-verifier/start.ts` | Configurable host defaults to `127.0.0.1`; `assertLoopbackVerifierHost` rejects non-loopback | Requires target URL, allowed target hosts, private signing key, access token and persistent nonce DB. Two fixed HTTP paths are served; other paths return 404. Graceful close exists. Production trust/baseline approval is external and must not be inferred from startup. Shared loopback health routes are integrated. Machine 2's 22-file/145-test Reality Proof suite passed, including the synthetic-config child-process HTTP integration test for the actual entry point; it verifies live/ready, response redaction, protected-route authentication and exact route handling. |
| MysticOS-CouncilBridge | `tools/reality-proof-council-bridge/start.ts` | Configurable host defaults to `127.0.0.1`; `assertLoopbackBindHost` accepts only localhost/IPv4 127/8/IPv6 ::1 | Requires target URL, approved expected fingerprint, public key, access token and exact allowed browser origins. Optional verifier URL. Loopback bind policy is covered by focused unit tests. Shared health routes are integrated in the handler. Machine 2's 22-file/145-test Reality Proof suite passed, including the synthetic-config child-process HTTP integration test for the actual entry point; it verifies live/ready, response redaction, protected-route origin enforcement and exact route handling. |
| MysticOS-ExcelEncryption | `tools/excel-encryption-server/start.mjs` | Fixed `127.0.0.1`; default port 5178 | Requires a 32+ character service token and normalized trusted proxy IPs. Request body/file limits and bounded server settings exist. The existing loopback listener exposes `GET /_ops/live` and `GET /_ops/ready` through the shared health helper before proxy/bearer checks; readiness follows successful startup configuration validation and crypto-provider module loading. Shutdown closes connections after a timeout. |
| MysticOS-ExcelCsdl | `tools/excel-csdl-server/start.ts` | Fixed `127.0.0.1`; default port 5177 | Requires absolute workbook path, trusted proxy addresses and service token. Uses a workbook reader and bounded HTTP server settings. Startup opens the configured workbook and validates the configured worksheet before listening; the existing loopback listener exposes shared `/_ops/live` and `/_ops/ready` routes before trusted-proxy and bearer checks. Shutdown closes connections after a timeout. Machine 2 synthetic-workbook HTTP integration test passed (1/1), verifying live/ready and protected-route authentication. |

## Cross-cutting blockers before SCM integration

1. **Health/readiness contract — implementation in progress:** `docs/WINDOWS_SERVICE_HEALTH_CONTRACT.md` defines loopback-only `GET /_ops/live` and `GET /_ops/ready`, fixed redacted response bodies, service-specific readiness semantics, and test requirements. Shared helper `tools/service-health/LocalServiceHealth.ts` is integrated into Council Bridge, Reality Proof Verifier, and Excel Encryption. Machine 2 reported 20/20 test files and 143/143 tests passing after the Reality Proof Verifier integration. Excel Encryption integration and synthetic-credential HTTP child-process integration test are committed; Machine 2 reported 1/1 focused integration test passing (HTTP live/ready and protected-route authentication). Founder Auth health routes and metadata-only readiness gating are implemented; Machine 2 reported 1/1 focused test file and 2/2 tests passing. Zalo Auth health routes and local-initialization readiness gating are implemented; Machine 2 reported 1/1 focused test file and 1/1 test passing. Caddy health endpoints remain unimplemented. Excel CSDL health integration and its synthetic-workbook HTTP child-process test are committed; Machine 2 reported 1/1 focused test passing, including readiness only after opening the temporary workbook and `CSDL` worksheet. SCM `Running` must not be treated as application readiness.
2. **Council Bridge bind validation — committed and runtime-tested on Machine 2:** `HostPolicy.ts` accepts only `localhost`, IPv4 127/8, or IPv6 `::1`; `start.ts` validates the configured bind host before creating the listener. `HostPolicy.test.ts` covers accepted loopback and rejected LAN/public/wildcard/hostname cases. The test is included in `npm run test:reality-proof`. Machine 2 reported **19/19 test files and 124/124 tests passed**, including 17 Council Bridge host-policy tests and 7 verifier host-policy tests.
3. **Service manifest — implemented as staging inventory:** `config/windows-services.manifest.json` records all seven reserved IDs, source-backed entry points/default loopback ports, conditional dependencies, required/optional classification, environment-variable names only, data-root references and health-probe contracts. Caddy's artifact/listener remains unresolved; Excel API source defaults are explicitly not production-approved fixed ports. Probe timeout/startup-grace/failure-threshold values remain null until separately reviewed. `scripts/validate-windows-service-manifest.mjs` performs read-only structural and source-consistency checks: declared environment-variable names must exactly match names found in each service's audited `sourceFiles`; entry points, bind hosts, default ports and port/bind environment-variable names are cross-checked against source. The validator also checks package scripts, dependencies, data-root references, loopback-only policy and fixed health schemas. The original 4/4 structural test baseline passed on Machine 2; the expanded 9-test source-aware suite is committed and awaits Machine 2 verification. Warnings now print to stdout so PowerShell does not misclassify expected warnings as native-command errors. No service is contacted or started.
4. **Secrets and identities:** Operations Manager must not generate, print, copy into command-line arguments, or provision Founder/Zalo/Reality Proof secrets. Per-service ACL and secret delivery must be designed before installation.
5. **Caddy artifact and routes:** no production Caddy binary pin, verified checksum, production config, canonical hostname or public ingress decision is established by this audit.
6. **Production-only Vite handlers:** Council code-evidence and Council reality-inspection currently live in Vite `configureServer` middleware. A static SPA build does not host them. Determine whether each is required in production, then migrate only approved capabilities into independently tested services.
7. **Excel Encryption proxy credential:** the development proxy currently injects a service token from process environment. Production needs a protected service environment and an explicitly reviewed edge route; never expose that token to the frontend.
8. **Service wrapper and account:** WinSW/Caddy versions, checksums, service identities, NTFS ACLs, startup dependencies, restart policy, log rotation and rollback remain unimplemented.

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

## Automatic manifest-driven health scan — source implementation

- `npm run mysticos:ops:health` and `-Action Health` now run a one-shot manifest-driven health scan automatically; the operator does not supply individual ports.
- The scan reads only the checked-in staging manifest. For each service with an implemented health contract and an explicit loopback source-default port, it first reads the TCP LISTEN table once and filters locally by port.
- It sends HTTP requests only when a listener exists on the manifest port and every listener on that port is loopback. A wildcard, LAN, public, or unclassified bind blocks the HTTP probe.
- It sends only unauthenticated GET requests to the manifest's fixed `/_ops/live` and `/_ops/ready` paths. Redirects and system proxy use are disabled; response bodies are capped at 256 bytes; the per-request timeout is explicitly set to 2000 ms in the manifest.
- The manifest's six implemented probes use `timeoutMs: 2000`. `startupGraceMs` and `failureThreshold` remain null because this implementation is a one-shot scan, not a background supervisor or restart policy. Caddy remains unsupported until its production artifact, listener and routes are resolved.
- Results distinguish unsupported probes, optional services not listening, required services not listening, bind-policy blocks, live failures, readiness failures, not-ready responses, and exact health-contract passes.
- The scan uses source-default ports only. It does not inspect a service process's environment; a runtime port override can therefore cause a source-default endpoint to appear absent. Such results must not be interpreted as proof that the service is stopped.
- A health pass proves only that the endpoint at the checked loopback port returned the fixed health contract. It does not identify the owning PID/application, prove that the service's runtime environment matches the manifest, establish business health, approve trust, or grant authority. Output explicitly labels endpoint identity as unverified.
- SCM state is reported separately. If no MysticOS service is registered in SCM, `Health` remains blocked even if a standalone endpoint passes; a standalone Node process is never automatically adopted as a managed service.
- The scan is read-only and one-shot. It does not install/start/stop services, restart processes, change network configuration, or activate production authority. Machine 2 runtime verification of the new automatic action is pending.
