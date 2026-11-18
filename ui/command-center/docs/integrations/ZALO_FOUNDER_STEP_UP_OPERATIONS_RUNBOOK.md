# Founder ↔ Zalo Step-up — Operations Runbook

**Status: OPERATIONS GUIDANCE ONLY — NOT A PRODUCTION ENABLEMENT APPROVAL.**

This runbook covers the optional server-to-server Founder step-up exchange used by the Zalo authentication service. It does not enable Zalo account linking, create a Zalo-to-MysticOS identity mapping, activate a Founder session from Zalo, or grant capabilities. Keep the Zalo provider deny-by-default and account linking disabled until the separate production-authority and account-linking gates have been reviewed and approved.

## 1. Deployment shape and trust boundaries

Run both Node services as separately supervised processes on the **same host**:

| Service | Default port | Bind address | Persistent data |
|---|---:|---|---|
| Founder Auth | 5176 | `127.0.0.1` | Founder credential file, identity registry, service-request nonce DB |
| Zalo Auth | 5179 | `127.0.0.1` | Zalo auth/session DB; reads the same Founder identity registry |

The public HTTPS reverse proxy is the only public ingress. It forwards browser-facing authentication routes to loopback. Zalo Auth calls the Founder step-up endpoint directly over loopback; it does not call the public hostname. Never publish ports 5176 or 5179 directly to the Internet.

The identity registry and nonce stores use SQLite and are **single-host/local-filesystem** components. Do not put them on SMB/NFS or share them between hosts. A multi-host deployment requires a separately reviewed transactional store with equivalent atomic replay protection and revocation semantics.

## 2. Configuration inventory

Use a deployment secret manager or a protected service environment. The table lists variable names, ownership, and purpose; values are not included here.

### Founder Auth process

| Variable | Required | Notes |
|---|---|---|
| `MYSTICOS_FOUNDER_CREDENTIAL_FILE` | Yes | Absolute path to the provisioned Founder credential file. |
| `MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH` | Yes | Absolute path to the provisioned SQLite identity registry. Parent directory must already exist and be private. |
| `MYSTICOS_FOUNDER_AUTH_ALLOWED_ORIGINS` | Yes | Comma-separated exact HTTPS origins; no paths, query, or fragment. |
| `MYSTICOS_FOUNDER_AUTH_TRUSTED_PROXY_ADDRESSES` | Yes | Comma-separated normalized IP literals observed as the Node TCP peer. |
| `MYSTICOS_FOUNDER_AUTH_PORT` | No | Decimal TCP port; default 5176. |
| `MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY` | When step-up enabled | Canonical base64url key material, at least 32 bytes. |
| `MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY` | When step-up enabled | Separate canonical base64url key material, at least 32 bytes. |
| `MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH` | When step-up enabled | Absolute path to persistent SQLite service-request nonce DB in a private, pre-existing directory. |

When step-up is enabled, Founder Auth requires the trusted proxy allowlist to include `127.0.0.1` for the local Zalo caller. Step-up configuration is considered present if either key variable is set; therefore configure **both keys and the nonce DB path together**. Partial configuration must fail startup.

### Zalo Auth process

| Variable | Required | Notes |
|---|---|---|
| `MYSTICOS_ZALO_APP_ID` | Yes | Numeric Zalo App ID. |
| `MYSTICOS_ZALO_APP_SECRET_KEY` | Yes | Zalo App Secret Key; 16–1024 characters. Treat as a secret. |
| `MYSTICOS_ZALO_REDIRECT_URI` | Yes | Exact HTTPS callback URL ending in `/__mysticos/zalo/callback`; no query or fragment. |
| `MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS` | Yes | Comma-separated exact origins; include the callback/frontend origin. |
| `MYSTICOS_ZALO_AUTH_TRUSTED_PROXY_ADDRESSES` | Yes | Comma-separated normalized IP literals; include the actual local proxy peer. |
| `MYSTICOS_ZALO_AUTH_PORT` | No | Decimal TCP port; default 5179. |
| `MYSTICOS_ZALO_AUTH_DB_PATH` | No | Absolute persistent SQLite path recommended for production; default is `data/zalo-auth/auth.sqlite`. |
| `MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH` | When step-up enabled | Must point to the same local registry file used by Founder Auth. |
| `MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY` | When step-up enabled | Must match Founder Auth's signing key exactly. |
| `MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY` | When step-up enabled | Must match Founder Auth's service key exactly and differ from the signing key. |
| `MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL` | When step-up enabled | Exact endpoint URL. Prefer `http://127.0.0.1:5176/__mysticos/founder-auth/zalo-step-up` for same-host loopback; otherwise use HTTPS. |

When any of the three Zalo step-up settings (signing key, service key, issuer URL) is present, all step-up dependencies must be configured. The issuer URL must be an exact HTTPS endpoint or exact loopback HTTP endpoint on `127.0.0.1`; do not use arbitrary HTTP hosts.

### Key separation rules

- Generate both keys independently with a cryptographically secure random generator or secret-manager key-generation facility.
- Each key must decode from canonical base64url to at least 32 bytes.
- The signing key and service-request HMAC key must be different byte sequences.
- The Founder and Zalo processes must receive the same value for each corresponding key.
- Never put keys in source code, `.env.example` with real values, frontend `VITE_*` variables, command-line arguments, test logs, issue comments, or chat.
- Restrict secret read access to the two service identities and authorized secret operators. Do not log environment dumps.
- Plan coordinated key rotation: update both services in one controlled maintenance window, restart both, and verify a new step-up exchange before restoring traffic.

## 3. Filesystem and SQLite protection

Use a dedicated data root outside the repository and outside any web-served directory. Example layout (paths are illustrative, not pre-created):

```text
C:\MysticOSData\
  founder-credentials\
    founder-credential.json
  founder-identity-registry\
    identity-registry.sqlite
  founder-service-nonces\
    service-nonces.sqlite
  zalo-auth\
    auth.sqlite
```

Requirements:

1. The parent directories for the Founder identity registry and Founder service nonce database must exist before service startup. They must be real directories, not symbolic links.
2. On POSIX, the application enforces private directory/file modes and owner-only database permissions for these stores. On Windows, explicitly configure NTFS ACLs; the application does not replace Windows ACL administration.
3. Grant access only to the relevant service identity, SYSTEM/required platform administrators, and the designated recovery operator. Remove inherited broad user/group access where policy permits.
4. Protect the SQLite database, `-wal`, and `-shm` sidecars, credential file, backups, and containing volume as authentication-sensitive data.
5. Use local fixed disks with SQLite locking support. Do not use network shares, cloud-sync folders, removable drives, or folders concurrently scanned/mutated by backup/sync agents unless the storage behavior has been validated.
6. Keep production data and test data in separate directories and separate service identities.

The Zalo database contains session-token digests, profile data, OAuth state, and encrypted pending PKCE verifier material. Its encryption key is derived from the Zalo App Secret Key. Preserve the matching App Secret Key with the backup recovery material; changing it can invalidate pending OAuth attempts.

The Founder identity registry's hash-chained audit is a local tamper-evidence mechanism, not an external immutable audit ledger. A host administrator who can rewrite the database can also rewrite an unkeyed hash chain. Export security-relevant audit events to a separately controlled system if independent retention is required.

## 4. Process supervision and startup order

Use a real process supervisor (for example, the organization's Windows service manager or Linux service manager). Configure automatic restart with bounded backoff, a dedicated non-interactive service identity, restricted filesystem access, and protected environment/secret injection. Do not use a developer terminal, interactive user session, or the Vite development server as production supervision.

Recommended startup sequence:

1. Confirm the data directories, ACLs, persistent volumes, secret-manager access, and exact environment variables.
2. Provision the Founder credential and local operator-attested Founder identity through the approved operator process. This is a separate privileged action and is **not** performed by this runbook.
3. Start Founder Auth and confirm it is listening only on loopback.
4. Start Zalo Auth and confirm it is listening only on loopback.
5. Confirm the public reverse proxy routes and TLS before allowing external traffic.
6. Perform the controlled smoke tests in section 6.

Repository scripts (run from `ui/command-center` under the configured service environment):

```powershell
npm run founder:auth-server
npm run zalo:auth-server
```

These commands are entry points for a process supervisor; do not run them now as part of documentation or test verification. The Founder service requires a provisioned credential file and identity registry. The optional step-up endpoint remains unavailable unless the complete step-up configuration is present.

For a supervised shutdown, stop accepting new traffic at the reverse proxy, ask the supervisor to stop Zalo Auth and Founder Auth cleanly, and wait for process exit before performing offline database maintenance. The services close their SQLite stores on graceful shutdown. Configure the supervisor's stop timeout to allow graceful close before any forced termination.

## 5. Reverse proxy and network controls

- Terminate public TLS at the approved reverse proxy and use a valid certificate for the exact public hostname.
- Keep Node listeners bound to `127.0.0.1`; firewall ports 5176 and 5179 from all non-loopback interfaces.
- Forward `/__mysticos/zalo/*` to Zalo Auth and `/__mysticos/founder-auth/*` to Founder Auth without stripping or rewriting the path.
- Preserve `Origin`, `Cookie`, and `Set-Cookie` headers. Do not cache login, callback, session, logout, or step-up responses.
- Configure request/body limits, connection limits, read/send timeouts, and per-client rate limits at the edge. The Node handlers also apply bounded request sizes, timeouts, socket limits, and in-process fallback limits; these are not a substitute for edge controls.
- Configure trusted proxy IPs from the actual TCP peer address seen by Node. Do not infer trust from `X-Forwarded-For` or `X-Forwarded-Proto`; the handlers do not use those headers as authentication evidence.
- Do not expose the Founder service-to-service step-up endpoint publicly. Zalo Auth should call the loopback issuer URL directly.
- Verify the exact public Zalo callback in the Zalo Developer Portal equals `MYSTICOS_ZALO_REDIRECT_URI`.

The existing Zalo Social Login guide contains an Nginx example for the Zalo route. Adapt it to the approved production topology and add a separate Founder route only where browser-facing Founder login/session/logout is intentionally enabled. Do not create a public route for the internal service-to-service step-up endpoint.

## 6. Operational verification checklist

Complete these checks in a controlled staging environment before production approval:

- [ ] Confirm both processes run under their intended service identities and bind only to loopback.
- [ ] Confirm no listener is reachable through a non-loopback interface and no direct public firewall rule exists for ports 5176/5179.
- [ ] Confirm missing or partial step-up configuration prevents startup rather than silently enabling a weaker mode.
- [ ] Confirm mismatched signing/service keys are rejected and the two configured keys are distinct.
- [ ] Confirm the Zalo process can reach only the exact Founder step-up endpoint and that an invalid service signature is rejected.
- [ ] Confirm the Founder service rejects requests from an untrusted TCP peer and does not trust forwarded headers.
- [ ] Confirm a valid Zalo session plus fresh Founder proof succeeds, and an incorrect Founder secret fails.
- [ ] Confirm replaying the same signed service request fails after Founder process restart.
- [ ] Confirm proof nonce replay fails and a revoked Founder identity fails subsequent step-up.
- [ ] Confirm service restart, clean shutdown, and abrupt process termination do not leave orphaned processes or corrupt SQLite state.
- [ ] Confirm rate limits and reverse-proxy limits are observable and return controlled failures.
- [ ] Confirm logs contain no secrets, cookies, OAuth codes, access tokens, proof tokens, raw nonces, or full environment values.
- [ ] Confirm backup restore is tested in an isolated environment, including matching secrets and all related database files.
- [ ] Confirm monitoring alerts on repeated 401/403/429/503 responses, process restarts, database errors, and failed audit-integrity checks.

Run the read-only Founder configuration preflight before starting Founder Auth:

```powershell
npm run founder:auth:check
```

The preflight validates Founder origins, trusted proxy addresses, port, credential schema, identity-registry schema and audit chain, and (when configured) the step-up key pair and durable service nonce database. SQLite databases are opened read-only; missing databases are reported rather than created. It never prints secret values or credential contents and exits non-zero when any check fails. On Windows it cannot prove NTFS ACL correctness, so those ACLs must be inspected separately. A warning that step-up is not configured is informational and does not enable it. This command does not validate Zalo's App credentials, callback, reverse proxy, TLS, service manager, or production readiness.

Automated local verification commands:

```powershell
npm run test:founder-auth
npm run test:zalo-auth
npm run mysticos:bootstrap:check
npm run build
```

The bootstrap check validates Zalo bootstrap configuration; it is not a complete production readiness assessment for both services. The automated suites use test credentials, test keys, and temporary databases. A passing test suite does not validate public DNS, production TLS, real secret-manager delivery, Windows service ACLs, reverse-proxy configuration, monitoring, or backup recovery.

## 7. Backup, restore, and key rotation

- Prefer a SQLite-consistent online backup mechanism, or stop **both** services cleanly before making offline copies. Do not copy only a live main database file while WAL mode is active; committed data may still be in the WAL.
- Back up the identity registry, Founder service nonce DB, Zalo auth DB, and Founder credential file as a coordinated recovery set. Encrypt backups and restrict access independently from the production host.
- Preserve the matching Zalo App Secret Key and both Founder step-up keys in the secret manager's recovery process. A database-only backup is not a complete recovery plan.
- Test restoration to an isolated host/path. Never overwrite the live production databases during a rehearsal.
- Treat restoration of an older nonce database as security-sensitive: it may omit recently consumed replay nonces. After restoring any Founder nonce DB or Zalo proof-nonce/session DB from a point-in-time backup, rotate **both** Founder step-up keys in the secret manager and update both services together before reopening step-up traffic. Revalidate the restored identity registry and audit chain.
- After key rotation, restart both services, verify a new step-up exchange, and verify that requests signed with the old service key and proofs signed with the old proof key are rejected.
- Changing the Zalo App Secret Key can invalidate pending OAuth attempts; plan for users to restart login after rotation.
- Do not downgrade to an older application against a newer SQLite schema unless compatibility has been explicitly tested.

## 8. Incident response

For suspected Founder credential compromise, step-up key exposure, registry tampering, or unauthorized access:

1. Remove the affected routes from public proxy traffic and stop the relevant service processes.
2. Preserve logs and database files as evidence; do not edit the original databases during triage.
3. Revoke the affected Founder identity through the approved operator revocation workflow when registry integrity permits. Revocation is one-way.
4. Rotate both Founder step-up keys and any affected Zalo App Secret Key using the secret manager. Coordinate the rotation across both services.
5. Restore only from a verified backup after investigating the incident and validating the audit chain.
6. Restart in isolated/staging mode, run the verification checklist, and obtain explicit operational/security approval before restoring traffic.

If the identity registry audit chain fails integrity verification or the registry cannot be read, treat Founder resolution as unavailable and fail closed. Do not manually edit SQLite rows to restore access.

## 9. Explicit non-goals and release gate

This runbook does not:

- Provision a real Founder identity or credential.
- Start, deploy, or expose either authentication service.
- Configure production DNS, certificates, firewall rules, Windows services, or a secret manager.
- Implement a Zalo-to-MysticOS identity mapping or link/confirm/unlink endpoints.
- Enable `ZaloAuthenticationProvider`, activate a `SecurityContext`, or grant capabilities.
- Replace the need for a production Founder authority, independent identity governance, external audit retention, or a separately reviewed account-linking implementation.

Production enablement requires a separate documented approval after the staging checks, operational ownership, incident response, backup recovery, and production Founder authority have been independently reviewed.
