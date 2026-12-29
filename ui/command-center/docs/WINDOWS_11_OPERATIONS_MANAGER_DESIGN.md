# MysticOS Windows 11 Operations Manager — Design

**Status: TARGET ARCHITECTURE / IMPLEMENTATION PLAN — NOT A PRODUCTION ENABLEMENT APPROVAL**

Target: Windows 11 Pro, one MysticOS host, access from both the trusted internal network and the public Internet.

This document defines the production operating model. It does not install services, provision Founder identity, generate or approve Reality Proof trust, configure a real Zalo app, create public DNS, change router/firewall settings, or enable production authority.

## 1. Operating goals

- One supported operator interface for install, start, stop, status, health, logs, update, and recovery.
- Services run unattended under Windows Service Control Manager (SCM), not in interactive PowerShell windows or a logged-in desktop session.
- One public HTTPS edge. Application services, databases, and management endpoints remain loopback-only.
- Internal and external users use the same canonical HTTPS hostname and application origin.
- Fail closed on missing, partial, mismatched, or unapproved security configuration.
- Preserve independent authorization boundaries: Founder provisioning, Reality Proof trust approval, and Zalo provider activation are explicit operator/governance actions.
- Development commands remain development-only. Production does not run Vite dev or preview servers.

## 2. Target topology

```text
                   Internal clients
                         |
              Internal DNS (same FQDN)
                         |
                         v
Internet --> Public DNS --> Router / approved edge controls
                              |
                        TCP 80 / 443 only
                              |
                              v
                   Windows 11 Pro host
                 +----------------------+
                 | Caddy Windows service|
                 | TLS / redirects      |
                 | exact route allowlist|
                 +----------+-----------+
                            |
               +------------+----------------------+
               |            |           |          |
               v            v           v          v
          Static SPA   Founder Auth  Zalo Auth  approved APIs
          dist/        127.0.0.1     127.0.0.1  loopback only
                       :5176         :5179
               |            |           |
               +------------+-----------+
                            |
                  protected local data root
                  SQLite / credentials / audit
```

Reality Proof verifier and Council bridge are separate loopback services and are started only when their complete, independently approved configuration exists. Optional services such as Zalo remain absent when not configured; partial configuration blocks startup rather than silently disabling individual checks.

### Network contract

- Public ingress: TCP 80 (redirect only) and TCP 443 (HTTPS) to the edge proxy, subject to the selected deployment method.
- No router forwarding or public firewall rules for Node ports (including 5176, 5177, 5178, 5179, verifier, or bridge ports).
- Node services bind to 127.0.0.1. Verify the actual TCP peer address seen by each service; do not trust forwarded headers as authentication evidence.
- Windows Firewall allows only the intended edge ingress. Remote Desktop, SMB, WinRM, database files, service-control endpoints, and administrative ports are not exposed as part of this application.
- Internal clients resolve the canonical hostname to the host's private LAN address (split-horizon DNS) or use a validated hairpin-NAT path. The certificate remains valid for that same hostname.
- Public DNS must resolve to the actual public edge. A stable public IP or an explicitly selected managed tunnel/edge is required. Do not assume the host has a directly reachable public address or that the ISP permits inbound ports.

## 3. Windows process supervision

Use Windows Service Control Manager with a pinned, reviewed Windows service wrapper such as WinSW for processes that are not native Windows services. Caddy's Windows documentation supports service operation through sc.exe or WinSW; WinSW documents install/start/stop/status operations and service-account configuration.

Proposed independently supervised services:

| Service ID | Process | Required state |
|---|---|---|
| MysticOS-Caddy | Caddy | Required for browser ingress |
| MysticOS-FounderAuth | Founder Auth Node entry point | Required only after real Founder credential and identity registry are separately provisioned |
| MysticOS-ZaloAuth | Zalo Auth Node entry point | Optional; absent unless genuine provider configuration is complete |
| MysticOS-RealityVerifier | Reality Proof verifier | Only with complete, approved signing/trust/nonce configuration |
| MysticOS-CouncilBridge | Reality Proof Council bridge | Only with complete, approved bridge configuration |
| MysticOS-ExcelEncryption | Excel encryption service | Only after a production-safe fixed port, protected service credential, proxy route and health contract are implemented |
| Other API services | Individually audited Node entry points | Only after production route and persistence review |

The static frontend is built once and served from a read-only release directory by Caddy; it is not a long-running Vite process.

Operations Manager is the control plane over SCM, not a parent Node process that owns every child. This avoids a single custom process supervisor becoming a second service manager. It must:
- install/update service definitions only after validation and explicit elevated operator consent;
- set automatic/delayed start and bounded recovery actions where appropriate;
- configure non-interactive, least-privilege service identities and NTFS ACLs;
- stop in dependency order and wait for graceful exit;
- expose clear SCM state plus application-level health state;
- detect a port occupied by an unknown process and refuse to attach to it;
- never dump environment variables, secret files, cookies, credentials, tokens, or raw nonces.

Do not use an interactive logged-in user as the service identity. Create dedicated local service identities or use a suitable managed identity where available. Grant only the exact executable, release, data, certificate, and secret read/write permissions required by each service. Do not grant every service access to all Founder/Zalo/Reality Proof secrets.

Pin wrapper and Caddy binary versions and verify their release checksums/signatures before installation. Do not download and execute an unpinned latest binary during routine startup.

### WinSW 2.15.0 launch contract — design approval only

WinSW 2.15.0 is a pinned candidate, not an approved or installed Caddy service wrapper. The generic launch contract is:

- Each Windows service has its own wrapper executable and its own adjacent, service-specific XML configuration. Do not share one XML file across services or infer the Caddy definition from FounderAuth/ZaloAuth definitions.
- The XML must declare the exact service identity, executable path, arguments, working directory, log configuration, and bounded graceful-shutdown behavior. Executable paths must be stable and must not depend on PATH or an incidental current directory.
- Do not embed credentials, tokens, or other secrets in XML or command-line arguments. Service identity and NTFS permissions remain separately governed by the least-privilege policy.
- Pin and verify the wrapper executable independently from the child application executable. Runtime verification must establish both wrapper and child process identity and SHA-256 independently.
- Installation and startup require separately reviewed artifacts, framework/runtime compatibility evidence, and explicit operator authorization. This design contract does not install, register, configure, or start a service.

**Caddy-specific status: BLOCKED.** Do not treat the WinSW 2.15.0 package candidate or its existing FounderAuth/ZaloAuth scope as proof of a deployable Caddy wrapper. Caddy remains blocked until the exact wrapper executable, its SHA-256/release provenance, the dedicated Caddy XML, and M2 framework/runtime validation evidence are available and reviewed.

## 4. Operator interface

The intended operator commands are:

| Command | Contract |
|---|---|
| `npm run mysticos:ops:install` | Elevated, explicit install/upgrade of approved Windows services; never provisions identities or trust |
| `npm run mysticos:ops:start` | Starts installed services in dependency order |
| `npm run mysticos:ops:stop` | Drains edge traffic where configured, then stops services in reverse dependency order |
| `npm run mysticos:ops:restart` | Controlled restart with preflight and post-start health verification |
| `npm run mysticos:ops:status` | Shows SCM state, process identity, bind address and configured/disabled/blocked status |
| `npm run mysticos:ops:health` | Runs local and external health probes without exposing secrets |
| `npm run mysticos:ops:logs` | Reads bounded, rotated, redacted service logs |
| `npm run mysticos:ops:update` | Stages a verified release, checks compatibility, switches release and supports rollback |
| `npm run mysticos:ops:recover` | Guided fail-closed recovery; no automatic credential, identity, key or trust recreation |

These are target command names, not claims that the commands already exist. Implementation must add tests for every command and keep current development commands unchanged.

## 5. Public and internal HTTPS

### Canonical hostname

Choose one real hostname, for example `mysticos.example.com` (illustrative only). Do not use this placeholder in configuration.

- Obtain and renew a publicly trusted TLS certificate for the exact hostname.
- Use that same HTTPS origin for internal and Internet clients.
- Internal DNS should resolve the name to the host's private LAN address; public DNS resolves to the public edge.
- Enforce HTTPS and secure cookie attributes. Preserve Origin, Cookie and Set-Cookie through the proxy.
- Do not cache login, callback, session, logout, step-up, evidence, or other sensitive API responses.
- Route only explicitly approved browser-facing endpoints. Deny internal service-to-service endpoints at the edge, especially Founder Zalo step-up and linked-login endpoints.
- No broad catch-all route to Founder Auth. Unknown routes must remain 404.
- Zalo callback must exactly match the genuine HTTPS callback registered in the Zalo Developer Portal.

### Edge exposure decision

**Selected ingress topology: managed tunnel / protected edge.**

The architecture decision is managed tunnel / protected edge. Direct router-forwarded ingress is not the selected topology.

This is a design selection only. It does not select a tunnel vendor or account, canonical hostname, DNS zone/records, connector placement, origin transport, access policy, or production listener. Those implementation details remain subject to separate review and authorization.

The intended boundary is:

- External clients reach the approved managed edge; the managed edge transports authorized HTTPS traffic to the protected host-side edge.
- Caddy remains the host-side HTTP/TLS routing component only if the subsequently approved origin design requires it. Its executable identity, listener, and origin protocol remain unresolved. The approved target health model separates (1) process liveness, verified through SCM state plus process identity; (2) local HTTPS edge readiness, verified against the loopback edge and the approved static SPA artifact; and (3) external reachability of the managed tunnel/public edge, checked separately. SCM Running alone is not readiness. No separate health listener is introduced, health endpoints remain denied from browser/public ingress, and health failures do not authorize automatic restart. Exact probe URI/port, hostname, origin transport, and timeout remain unresolved. The static SPA release-marker format is specified below at design level; no probe is implemented or activated.
### Health verification acceptance criteria

The approved health model has three independent results. A result in one layer must not be used as evidence for another layer.

**1. Process liveness and executable identity**

- Query the exact SCM service name and require an unambiguous service record with state `Running` and a usable service PID.
- Resolve that PID to the actual process and verify the service-to-process association. A process name such as `caddy.exe`, a listening socket, or SCM `Running` by itself is insufficient.
- Read the process executable path and calculate SHA-256 from the executable at that path. Require an exact match with the approved artifact pin; for Caddy this is the pinned `caddy.exe` binary hash in the service manifest.
- If a service wrapper is used, verify the SCM PID identifies the wrapper, verify the wrapper executable path and SHA-256 against a separately approved wrapper artifact pin, and independently identify the Caddy child process owned/launched by that service. Verify the child's executable path and SHA-256 against the Caddy binary pin. Do not treat the wrapper hash as evidence of the child binary or vice versa.
- Resolve executable paths to their actual on-disk targets before hashing. Hash the executable image associated with the observed process, not a package archive, XML file, file name, or cached manifest value. Compare against immutable, separately approved pins and retain the observed path, PID, file hash, and comparison result as bounded evidence. If the process exits or its identity changes during collection, discard the partial result and return `UNKNOWN`.
- Missing/ambiguous SCM metadata, inaccessible process metadata, unresolved executable path, unapproved wrapper pin, PID mismatch, or hash mismatch returns `UNKNOWN` or `BLOCKED`; it must never be coerced to PASS. Record only bounded, non-secret evidence.

**2. Local HTTPS edge readiness**

- Probe the host-side edge over loopback HTTPS only, using the subsequently approved canonical hostname for both TLS SNI and HTTP Host. Do not substitute an arbitrary IP URL or disable certificate validation.
- Require normal certificate-chain and hostname validation. A TLS handshake alone is not readiness.
- Request the subsequently approved static SPA entry URI and verify the expected successful status, content type, and approved release identity marker. Verify the marker/content against the reviewed immutable release artifact; a generic 200 response or arbitrary HTML is insufficient.

**Static SPA release marker contract — approved at design level.**

- Every immutable production SPA release must carry a unique, immutable release ID. The ID is not `latest`, a timestamp, a hostname, or a mutable deployment label.
- The served `index.html` must expose the release ID through the fixed metadata key `mysticos-release-id`. The value must match the release manifest for the exact artifact being served.
- A protected, local release manifest must bind that release ID to SHA-256 digests for `index.html` and the complete reviewed artifact file set. The manifest is operator-side verification evidence, not a public API and must contain no secrets.
- The readiness verifier obtains the expected release ID and digests from the reviewed immutable local manifest, fetches the approved SPA entry through the loopback HTTPS edge, and compares the returned marker and content digest with those expected values. A generic HTTP 200, an unrecognized marker, a missing manifest, or any mismatch is `NOT_READY` / `BLOCKED`.
- A release switch must not mutate an already approved release directory or manifest in place. The verifier must not silently accept a newer or unknown release. Rollback selects a previously reviewed immutable release and its matching manifest.
- This contract does not select the SPA URI, hostname, listener port, origin protocol, or timeout, and does not approve or publish a production release.
- Use an explicit finite timeout. A failed probe reports not-ready/unknown and does not trigger restart, service reconfiguration, or fallback ingress.
- The exact URI, port, hostname, origin protocol, timeout, and release-marker format remain unset until separately approved. No separate health listener is introduced. Any operator-only health URI remains denied at browser/public ingress.

**3. External reachability**

- Test the managed tunnel/protected public edge separately using the approved public hostname and an independently defined external probe.
- Report external reachability separately from process liveness and local HTTPS readiness. External failure does not prove the local Caddy process is dead; local readiness does not prove the public edge is reachable.

These criteria define acceptance evidence only. They do not implement a probe, select unresolved deployment values, authorize automatic recovery, or change the current Caddy manifest state of `unsupported`. Production Caddy remains blocked until the required values, executable identities, implementation, and focused tests are reviewed and approved.

- Application services and management endpoints remain loopback-only and are never exposed directly to the Internet.
- Do not introduce direct router forwarding of application traffic as an implicit fallback.

A managed tunnel adds third-party availability, account, DNS, identity, and access-policy dependencies. Before implementation, document the provider, account ownership, connector identity and placement, origin authentication/transport, trusted-proxy boundary, failure behavior, and recovery procedure.

This selection does not authorize installing a tunnel agent, creating a provider account, publishing or changing DNS, altering router/firewall rules, configuring ingress, installing or starting Caddy, or enabling production traffic. If a CDN/WAF/tunnel is placed in front of Caddy, trust only explicitly configured proxy addresses derived from the actual socket peer; never trust arbitrary X-Forwarded-* values.

## 6. Production frontend and API compatibility gates

The current repository must not be treated as production-ready merely because `npm run build` succeeds.

Audit findings from the current source:
- `tools/environment-bootstrap/bootstrap.mjs` is a development bootstrap: it starts Node children and the existing Excel/Vite development launcher. It is not the production service manager.
- `scripts/mysticos-auth-local-session.ps1` explicitly refuses production and validates a local-only Caddy-to-Vite profile. It must remain local-only.
- `vite.config.ts` currently registers Council code-evidence and Council reality-inspection handlers via Vite `configureServer` middleware. A static production build served by Caddy does not run those handlers. Each required production API must be moved behind an independently testable Node service or another explicitly approved production server adapter, with authentication, body limits, origin policy, rate limits, persistence and audit behavior preserved.
- Excel encryption development launcher allocates an ephemeral port and random in-memory service token. Production requires a fixed loopback port, protected secret delivery, independent service lifecycle, authenticated proxy route and health tests. Never put the token in frontend `VITE_*` variables or source-controlled config.
- Any other API implemented only as a Vite dev middleware or dev proxy must be identified and migrated before public release.

A production route inventory must list every frontend API path, owning service, method, auth model, maximum request size, rate limit, cache policy, data store, health check and edge allow/deny rule. Unknown paths fail closed.

## 7. Data, secrets and identity boundaries

- Put production data outside the Git repository and outside the static web root, on a local NTFS volume.
- Keep credentials, identity registry, session DB, nonce DB, Zalo DB, Reality Proof nonce DB, logs and backups in separately ACL-controlled directories.
- SQLite files and their WAL/SHM sidecars are sensitive. Use local storage, not SMB/NFS/cloud-sync folders. Coordinate backups with SQLite-aware online backup or cleanly stopped services.
- Inject secrets through a protected service environment or approved local secret store. Never store real values in Git, frontend bundles, command-line arguments, issue comments, chat, or logs.
- Separate service identities and secret access. Founder Auth must not receive Zalo App Secret unless its implementation explicitly requires it; Caddy must not read Founder credentials or signing keys.
- Keep Founder credential provisioning and Founder identity provisioning as separate, explicitly authorized steps with approved Founder ID and approval evidence. Operations Manager must not invoke either provisioning command automatically.
- Reality Proof stays fail-closed until the verifier signing authority, public trust anchor, and independently approved expected fingerprint/baseline are supplied through the approved process. A captured local baseline is only a review candidate.
- Zalo remains disabled when no genuine app is configured. Require the real App ID, App Secret, exact public HTTPS callback, allowed origins and trusted proxy policy together. Never fabricate values.
- Never auto-create a Founder identity, grant SecurityCapabilities, approve a baseline, or enable production authority as part of install/start/recovery.

## 8. Windows 11 host requirements

Windows 11 Pro can host this single-node arrangement, but it is not a substitute for a supported server platform or a high-availability deployment.

Before public exposure:
- use a dedicated, patched host with BitLocker and Secure Boot where supported;
- use a fixed LAN address or DHCP reservation and a tested DNS plan;
- disable sleep/hibernate during the approved service window and plan for power loss (UPS recommended);
- configure Windows Update maintenance/reboot windows and post-reboot service verification;
- enable Defender and firewall; avoid broad inbound rules;
- use separate admin and service accounts; protect local administrator access and recovery keys;
- maintain encrypted, off-host backups and test restore to an isolated location;
- define monitoring, incident response, service ownership and a maintenance window;
- confirm ISP terms, CGNAT status, public IPv4/IPv6 reachability and router capabilities before selecting direct ingress.

A single Windows 11 host remains a single point of failure. For business-critical uptime, move the public edge and/or application services to an appropriately managed server platform with tested redundancy rather than promising HA on one desktop OS host.

## 9. Rollout phases and release gates

### Phase A — inventory and design
- Freeze the production API route inventory.
- Identify all required services and their current bind addresses, environment contracts, data paths and health endpoints.
- Confirm canonical FQDN, DNS ownership, direct-edge vs managed-tunnel choice, public reachability, internal DNS and certificate method.
- Define service identities, ACL matrix, backup plan, log retention and rollback.

### Phase B — production runtime
- Build immutable frontend release artifacts.
- Migrate Vite-only middleware/proxies to production-owned services and tests.
- Give every required Node service a fixed loopback bind, validated config, graceful shutdown, health/readiness endpoint and redacted structured logs.
- Add service manifests and Operations Manager commands. Pin and verify Caddy/WinSW artifacts.
- Add tests for service install/remove idempotency, startup order, crash recovery, port conflict, stop timeout, missing/partial secrets and unknown route denial.

### Phase C — isolated staging
- Install services under dedicated non-interactive identities.
- Validate loopback-only binds and NTFS ACLs.
- Validate TLS, split DNS, route allowlist, callback query preservation, cookie behavior, rate limits and external reachability.
- Exercise service crash/restart, host reboot, clean shutdown, database WAL handling and backup restore.
- Verify logs do not contain secrets, cookies, OAuth codes, access tokens, proof tokens or raw nonces.

### Phase D — separately approved activation
- Provision real Founder credential and identity only through approved operator workflow.
- Approve Reality Proof trust anchor and baseline independently.
- Configure Zalo only with genuine app credentials and exact registered callback.
- Obtain separate security/operations approval before public traffic is enabled.

### Phase E — production operation
- Deploy a verified release with rollback.
- Start services through SCM; validate both local and external health.
- Monitor restarts, 401/403/429/5xx rates, TLS renewal, database errors, disk space, backup success and audit-integrity failures.
- Keep a documented stop/drain/restore incident procedure.

## 10. Decisions required before installer implementation

The following values are intentionally not guessed:

1. Canonical public DNS hostname and who controls its DNS.
2. Direct router forwarding or managed tunnel/protected edge.
3. Public IPv4/IPv6 reachability, CGNAT status and router control.
4. Internal DNS capability (split-horizon) or confirmed hairpin NAT.
5. Whether this Windows 11 host is dedicated and allowed to remain on continuously.
6. Which API capabilities must be production-enabled in the first release.

Until these are confirmed, implement and test the local service manager and production runtime in staging mode only. Do not create public DNS records, install a tunnel, open router ports, bind public listeners, or enable production authority.


## 11. Implementation progress — read-only control-plane phase

The first implementation slice adds a read-only Windows 11 host preflight and SCM inventory. It is intentionally not a service installer.

Commands:
- `npm run mysticos:ops:check` — verifies Windows 11, repository package-manager pin, Node/npm versions, and local repository path.
- `npm run mysticos:ops:status` — lists only the reserved MysticOS service IDs and SCM state. It does not print executable paths, command lines, environment variables, or secrets.
- `npm run mysticos:ops:health` — reports SCM state but deliberately returns blocked until service-specific application health probes are implemented. SCM Running is not treated as application readiness.

Current implementation boundaries:
- No Windows service is installed, started, stopped, reconfigured, or removed.
- No WinSW/Caddy binaries are downloaded or executed.
- No local Caddy-to-Vite development profile is registered as a production service.
- No DNS, router, firewall, tunnel, public listener, Founder provisioning, Reality Proof trust approval, or Zalo activation is performed.
- Install/start/stop/restart/update/recovery are not exposed as operational commands yet. They must be added only with validated production service adapters, a protected service manifest, least-privilege service identities, and tested health/rollback contracts.

This phase is a verified control-plane foundation, not a deployable production stack. Do not interpret a successful host preflight as proof that MysticOS is ready for public traffic.
