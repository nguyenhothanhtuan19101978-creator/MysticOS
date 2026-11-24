# Windows Operations Manager — Production Adapter Audit

**Status:** source inventory only; no production enablement approval.

This audit records what the current entry points prove from source. It does not provision credentials, activate authority, install services, or select public ingress.

## Current entry-point inventory

| Reserved service | Entry point | Bind contract observed | Configuration / operational observations |
|---|---|---|---|
| MysticOS-Caddy | Not yet identified as a pinned production artifact/configuration | Not established by this audit | Must be separately pinned, checksum/signature verified, and given an explicit route allowlist. The existing localhost Caddy-to-Vite profile remains development-only. |
| MysticOS-FounderAuth | `tools/founder-auth-server/start.ts` | Fixed `FOUNDER_AUTH_BIND_HOST`; policy source defines loopback | Requires credential file path, identity registry DB, session DB, exact allowed origins, trusted proxy addresses. Step-up signing/service keys and nonce DB are an optional all-or-nothing capability. Shared loopback health routes are integrated before proxy checks. Readiness requires initialized stores/handler plus metadata-only confirmation that the credential path is a regular, bounded file; it never reads or parses credential bytes. Machine 2 synthetic-resource HTTP integration test passed (2/2), verifying ready with a temporary credential file and not_ready when absent. |
| MysticOS-ZaloAuth | `tools/zalo-auth-server/start.ts` | Fixed `ZALO_AUTH_BIND_HOST`; policy source defines loopback | Requires genuine App ID, App Secret, exact redirect URI, allowed origins and trusted proxy list. Persistent SQLite store and Windows ACL helper are present. Founder step-up integration is conditional and requires its own configuration. Shutdown closes store/identity registry. Optional service must remain absent unless all provider configuration is approved. |
| MysticOS-RealityVerifier | `tools/reality-proof-verifier/start.ts` | Configurable host defaults to `127.0.0.1`; `assertLoopbackVerifierHost` rejects non-loopback | Requires target URL, allowed target hosts, private signing key, access token and persistent nonce DB. Two fixed HTTP paths are served; other paths return 404. Graceful close exists. Production trust/baseline approval is external and must not be inferred from startup. |
| MysticOS-CouncilBridge | `tools/reality-proof-council-bridge/start.ts` | Configurable host defaults to `127.0.0.1`; `assertLoopbackBindHost` accepts only localhost/IPv4 127/8/IPv6 ::1 | Requires target URL, approved expected fingerprint, public key, access token and exact allowed browser origins. Optional verifier URL. Loopback bind policy is covered by focused unit tests. |
| MysticOS-ExcelEncryption | `tools/excel-encryption-server/start.mjs` | Fixed `127.0.0.1`; default port 5178 | Requires a 32+ character service token and normalized trusted proxy IPs. Request body/file limits and bounded server settings exist. The existing loopback listener exposes `GET /_ops/live` and `GET /_ops/ready` through the shared health helper before proxy/bearer checks; readiness follows successful startup configuration validation and crypto-provider module loading. Shutdown closes connections after a timeout. |
| MysticOS-ExcelCsdl | `tools/excel-csdl-server/start.ts` | Fixed `127.0.0.1`; default port 5177 | Requires absolute workbook path, trusted proxy addresses and service token. Uses a workbook reader and bounded HTTP server settings. Startup opens the configured workbook and validates the configured worksheet before listening; the existing loopback listener exposes shared `/_ops/live` and `/_ops/ready` routes before trusted-proxy and bearer checks. Shutdown closes connections after a timeout. Machine 2 synthetic-workbook HTTP integration test passed (1/1), verifying live/ready and protected-route authentication. |

## Cross-cutting blockers before SCM integration

1. **Health/readiness contract — implementation in progress:** `docs/WINDOWS_SERVICE_HEALTH_CONTRACT.md` defines loopback-only `GET /_ops/live` and `GET /_ops/ready`, fixed redacted response bodies, service-specific readiness semantics, and test requirements. Shared helper `tools/service-health/LocalServiceHealth.ts` is integrated into Council Bridge, Reality Proof Verifier, and Excel Encryption. Machine 2 reported 20/20 test files and 143/143 tests passing after the Reality Proof Verifier integration. Excel Encryption integration and synthetic-credential HTTP child-process integration test are committed; Machine 2 reported 1/1 focused integration test passing (HTTP live/ready and protected-route authentication). Founder Auth health routes and metadata-only readiness gating are implemented; Machine 2 reported 1/1 focused test file and 2/2 tests passing. Zalo Auth and Caddy health endpoints remain unimplemented. Excel CSDL health integration and its synthetic-workbook HTTP child-process test are committed; Machine 2 reported 1/1 focused test passing, including readiness only after opening the temporary workbook and `CSDL` worksheet. SCM `Running` must not be treated as application readiness.
2. **Council Bridge bind validation — committed and runtime-tested on Machine 2:** `HostPolicy.ts` accepts only `localhost`, IPv4 127/8, or IPv6 `::1`; `start.ts` validates the configured bind host before creating the listener. `HostPolicy.test.ts` covers accepted loopback and rejected LAN/public/wildcard/hostname cases. The test is included in `npm run test:reality-proof`. Machine 2 reported **19/19 test files and 124/124 tests passed**, including 17 Council Bridge host-policy tests and 7 verifier host-policy tests.
3. **Service manifest:** define a versioned, source-controlled manifest for executable entry point, fixed port, dependencies, required/optional status, environment-variable *names* (never values), data roots and health probe. Do not guess ports where policy is not yet fixed.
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
5. Add a declarative staging manifest and read-only manifest validation.
7. Add unit/integration tests for the manifest and probes.
8. Only then implement an elevated, explicit WinSW/SCM installer with dry-run/plan output and rollback. Do not invoke it during preflight.

## Explicit non-actions

This audit does not install/start/stop services, download binaries, create service accounts, change DNS/router/firewall, expose ports, provision Founder identity, approve Reality Proof trust, activate Zalo, or enable production authority. No GitHub Actions workflow is to be run.
