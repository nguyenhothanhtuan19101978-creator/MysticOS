# Founder ↔ Zalo Step-up — Operations Runbook

**Status: OPERATIONS GUIDANCE ONLY — NOT A PRODUCTION ENABLEMENT APPROVAL.**

This runbook covers the local implementation of Founder step-up, durable one-to-one Zalo↔Founder linking, and the authenticated Zalo-to-Founder session handoff. These flows are implemented in source but are **not production-enabled** by this runbook. They do not grant SecurityCapabilities or recovery authority. Keep production routes and provider activation disabled until production authority, secrets, proxy policy, and operational gates are separately approved.

## 1. Deployment shape and trust boundaries

Run both Node services as separately supervised processes on the **same host**:

| Service | Default port | Bind address | Persistent data |
|---|---:|---|---|
| Founder Auth | 5176 | `127.0.0.1` | Founder credential file, identity registry, service-request nonce DB |
| Zalo Auth | 5179 | `127.0.0.1` | Zalo auth/session DB; reads the same Founder identity registry |

The public HTTPS reverse proxy is the only public ingress. It forwards browser-facing authentication routes to loopback. Zalo Auth calls the Founder step-up and linked-login service endpoints directly over loopback; it does not call the public hostname. Both service endpoints require the signed service-request HMAC and durable one-time nonce checks. Never publish ports 5176 or 5179 directly to the Internet.

The identity registry and nonce stores use SQLite and are **single-host/local-filesystem** components. Do not put them on SMB/NFS or share them between hosts. A multi-host deployment requires a separately reviewed transactional store with equivalent atomic replay protection and revocation semantics.

## 2. Configuration inventory

Use a deployment secret manager or a protected service environment. The table lists variable names, ownership, and purpose; values are not included here.

### Founder Auth process

| Variable | Required | Notes |
|---|---|---|
| `MYSTICOS_FOUNDER_CREDENTIAL_FILE` | Yes | Absolute path to the provisioned Founder credential file. |
| `MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH` | Yes | Absolute path to the provisioned SQLite identity registry. Parent directory must already exist and be private. |
| `MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH` | Yes | Absolute path to the private SQLite database shared by all Founder Auth processes on the same host; parent directory must already exist and be private. |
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
- Do not expose either Founder service-to-service endpoint (`/zalo-step-up` or `/zalo-login`) publicly. Zalo Auth should call the configured loopback issuer host directly for both.
- Verify the exact public Zalo callback in the Zalo Developer Portal equals `MYSTICOS_ZALO_REDIRECT_URI`.

The existing Zalo Social Login guide contains an Nginx example for the Zalo route. Adapt it to the approved production topology and add a separate Founder route only where browser-facing Founder login/session/logout is intentionally enabled. Do not create a public route for the internal service-to-service step-up endpoint.

### 5.1 Nginx reference configuration (same-host deployment)

The following is a **reference template**, not a production-ready file. It assumes Nginx and both Node services run on the same host, so Node observes the proxy TCP peer as `127.0.0.1`. Replace the example hostname and certificate paths, validate the syntax with the installed Nginx version, and test in staging before loading it. Keep the `limit_req_zone` directives in the Nginx `http` context.

```nginx
# http {} context
limit_req_zone $binary_remote_addr zone=mysticos_zalo_auth:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=mysticos_founder_auth:10m rate=5r/s;

server {
    listen 80;
    server_name auth.example.com;
    return 308 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name auth.example.com;

    ssl_certificate     /etc/ssl/certs/auth.example.com.fullchain.pem;
    ssl_certificate_key /etc/ssl/private/auth.example.com.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_session_tickets off;

    client_max_body_size 4k;
    client_header_timeout 10s;
    client_body_timeout 10s;
    send_timeout 20s;

    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer" always;

    # Browser-facing Zalo OAuth, callback, session, logout and step-up routes.
    location ^~ /__mysticos/zalo/ {
        limit_req zone=mysticos_zalo_auth burst=20 nodelay;
        proxy_pass http://127.0.0.1:5179;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Connection "";
        proxy_connect_timeout 3s;
        proxy_send_timeout 10s;
        proxy_read_timeout 20s;
        proxy_cache off;
    }

    # Explicitly block both internal Zalo-to-Founder service endpoints.
    location = /__mysticos/founder-auth/zalo-step-up { return 404; }
    location = /__mysticos/founder-auth/zalo-login { return 404; }

    # Only expose the three browser-facing Founder Auth routes.
    location = /__mysticos/founder-auth/login {
        limit_req zone=mysticos_founder_auth burst=10 nodelay;
        proxy_pass http://127.0.0.1:5176;
        include /etc/nginx/snippets/mysticos-auth-proxy-headers.conf;
    }
    location = /__mysticos/founder-auth/session {
        limit_req zone=mysticos_founder_auth burst=10 nodelay;
        proxy_pass http://127.0.0.1:5176;
        include /etc/nginx/snippets/mysticos-auth-proxy-headers.conf;
    }
    location = /__mysticos/founder-auth/logout {
        limit_req zone=mysticos_founder_auth burst=10 nodelay;
        proxy_pass http://127.0.0.1:5176;
        include /etc/nginx/snippets/mysticos-auth-proxy-headers.conf;
    }

    # No generic Founder location: unknown/internal Founder paths are not routed.
}
```

The referenced `mysticos-auth-proxy-headers.conf` snippet should contain:

```nginx
proxy_http_version 1.1;
proxy_set_header Host $host;
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-For $remote_addr;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_set_header Connection "";
proxy_connect_timeout 3s;
proxy_send_timeout 10s;
proxy_read_timeout 20s;
proxy_cache off;
```

Important deployment notes:

- Do not use a broad `location ^~ /__mysticos/founder-auth/` proxy rule. Only the three exact browser-facing routes above should be public; both internal `zalo-step-up` and `zalo-login` routes must remain inaccessible from the public proxy.
- The Zalo service-to-service issuer URL remains `http://127.0.0.1:5176/__mysticos/founder-auth/zalo-step-up` on this same-host topology. The linked-login request uses the same loopback origin at `/__mysticos/founder-auth/zalo-login`. Neither endpoint must use the public domain.
- With Nginx on the same host, configure both Node trusted-proxy lists with the actual socket peer `127.0.0.1`. Founder Auth also needs `127.0.0.1` for the local Zalo process when step-up is enabled. Do not add arbitrary Internet/client IP ranges.
- Do not assume forwarded headers establish trust. The Node handlers authorize the TCP peer address and ignore forwarded headers as authentication evidence. The example overwrites forwarded-address headers rather than appending untrusted client-supplied values.
- The sample uses a single hostname for illustration. The browser-facing origin must match the exact HTTPS origin configured in both services; the Zalo redirect URI must match the exact public callback URL registered with Zalo.
- If the reverse proxy is IIS/ARR, Caddy, a container gateway, or runs on another host, do not copy this Nginx template verbatim. Recalculate the Node-observed TCP peer addresses and use a proxy-specific configuration with the same route allowlist and internal-endpoint denial.
- Do not enable HSTS `includeSubDomains` or preload until every affected subdomain is confirmed HTTPS-only. Manage certificate renewal and private-key ACLs outside this application.

### 5.2 IIS + ARR reference configuration (same-host Windows deployment)

This template assumes IIS, ARR, URL Rewrite, and both Node services run on the **same Windows host**. IIS terminates public TLS; ARR forwards to Node over loopback HTTP. The Node handlers authorize the TCP peer address, not forwarded headers. On this topology, configure the Node trusted-proxy allowlists for the actual loopback peer (normally `127.0.0.1`; verify the observed address in staging, including IPv4-mapped IPv6 behavior).

**IIS prerequisites and server settings**

1. Install IIS, URL Rewrite 2.x, and Application Request Routing (ARR) supported by the Windows Server/IIS version in use.
2. In IIS Manager, select the server node → **Application Request Routing Cache** → **Server Proxy Settings** → enable **Proxy** → Apply.
3. In the server-level Configuration Editor, inspect `system.webServer/proxy`. Set `preserveHostHeader` to `True` if the deployment requires the original public Host header to reach the backend. The MysticOS handlers do not use Host or forwarded headers as authentication evidence; allowed Origin and the TCP peer allowlist remain authoritative.
4. Create one dedicated IIS site bound to the exact public hostname on HTTPS 443 with a valid certificate. Add HTTP 80 only if it is used solely to redirect to the fixed HTTPS hostname. Do not expose the Node ports through Windows Firewall.
5. Set ARR proxy timeout to a bounded value appropriate for the OAuth exchange (for example, 30 seconds); the Node servers themselves enforce request/socket timeouts. Do not enable response caching for these authentication routes.

**Site-root `web.config` reference**

Replace `auth.example.com` with the exact production hostname. The three Founder browser routes are deliberately exact matches. The internal `zalo-step-up` endpoint is explicitly denied before any forwarding rule; no catch-all Founder proxy rule is present.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <security>
      <requestFiltering>
        <requestLimits maxAllowedContentLength="4096"
                       maxUrl="8192"
                       maxQueryString="4096" />
      </requestFiltering>
    </security>
    <rewrite>
      <rules>
        <rule name="MysticOS HTTPS redirect" stopProcessing="true">
          <match url="^(.*)$" />
          <conditions>
            <add input="{HTTPS}" pattern="off" />
          </conditions>
          <action type="Redirect"
                  url="https://auth.example.com/{R:1}"
                  appendQueryString="true"
                  redirectType="Permanent" />
        </rule>

        <!-- Never publish the internal server-to-server Founder endpoints. -->
        <rule name="Deny internal Founder Zalo service endpoints" stopProcessing="true">
          <match url="^__mysticos/founder-auth/(zalo-step-up|zalo-login)/?$"
                 ignoreCase="false" />
          <action type="CustomResponse"
                  statusCode="404"
                  statusReason="Not Found"
                  statusDescription="Not Found" />
        </rule>

        <!-- Browser-facing Zalo OAuth, callback, session, logout and step-up. -->
        <rule name="MysticOS Zalo Auth to loopback" stopProcessing="true">
          <match url="^__mysticos/zalo/(.*)$" ignoreCase="false" />
          <action type="Rewrite"
                  url="http://127.0.0.1:5179/__mysticos/zalo/{R:1}"
                  appendQueryString="true" />
        </rule>

        <rule name="MysticOS Founder login to loopback" stopProcessing="true">
          <match url="^__mysticos/founder-auth/login$" ignoreCase="false" />
          <action type="Rewrite"
                  url="http://127.0.0.1:5176/__mysticos/founder-auth/login"
                  appendQueryString="true" />
        </rule>
        <rule name="MysticOS Founder session to loopback" stopProcessing="true">
          <match url="^__mysticos/founder-auth/session$" ignoreCase="false" />
          <action type="Rewrite"
                  url="http://127.0.0.1:5176/__mysticos/founder-auth/session"
                  appendQueryString="true" />
        </rule>
        <rule name="MysticOS Founder logout to loopback" stopProcessing="true">
          <match url="^__mysticos/founder-auth/logout$" ignoreCase="false" />
          <action type="Rewrite"
                  url="http://127.0.0.1:5176/__mysticos/founder-auth/logout"
                  appendQueryString="true" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
```

**Important IIS/ARR notes**

- Install and enable ARR proxying at server scope; URL Rewrite rules alone do not make IIS a reverse proxy. Microsoft documents this setup in the [IIS reverse-proxy walkthrough](https://learn.microsoft.com/en-us/iis/extensions/url-rewrite-module/reverse-proxy-with-url-rewrite-v2-and-application-request-routing).
- Use the IIS site's HTTPS binding and certificate for the exact hostname. The redirect above intentionally uses a fixed hostname rather than reflecting an arbitrary incoming Host header. If you serve multiple hostnames, create separate explicit bindings and redirect rules.
- Do not add a generic rule such as `^__mysticos/founder-auth/(.*)`. That would risk exposing internal routes. Unknown Founder paths should remain IIS 404s.
- ARR may add or preserve `X-Forwarded-For` and related headers. MysticOS currently does **not** use these headers to establish trust or recover the original client IP; the Node service sees IIS as its TCP peer. Configure `MYSTICOS_FOUNDER_AUTH_TRUSTED_PROXY_ADDRESSES` and `MYSTICOS_ZALO_AUTH_TRUSTED_PROXY_ADDRESSES` for that peer only. When step-up is enabled, Founder also requires `127.0.0.1` for the Zalo loopback service caller.
- Preserve `Origin`, `Cookie`, and `Set-Cookie`; do not rewrite authentication response bodies or cookies. Do not enable IIS/ARR output caching for these paths. Confirm that the Zalo callback query string is forwarded unchanged.
- The request-filtering limits above are a starting point, not a substitute for testing the actual OAuth callback query length and request payloads in staging. Raise them only to the smallest measured safe value if the real callback requires it.
- IIS/ARR does not, by itself, provide the full per-client authentication rate-limiting policy required here. Use an approved WAF or edge control for per-client rate limits and connection protections; retain the Node handler's own rate limits.
- If a firewall, load balancer, CDN, or another proxy sits in front of IIS, Node still sees IIS as its direct peer, but the outer layer must separately restrict ingress to the approved IIS endpoint and enforce client-facing controls. Do not add those outer proxy addresses to Node's allowlist unless they are the actual TCP peer.
- Validate the installed IIS/ARR version, configuration inheritance, rule ordering, TLS binding, certificate private-key ACL, and behavior in an isolated staging site before applying to production.

## 6. Operational verification checklist

Complete these checks in a controlled staging environment before production approval:

- [ ] Confirm both processes run under their intended service identities and bind only to loopback.
- [ ] Confirm no listener is reachable through a non-loopback interface and no direct public firewall rule exists for ports 5176/5179.
- [ ] Confirm missing or partial step-up configuration prevents startup rather than silently enabling a weaker mode.
- [ ] Confirm mismatched signing/service keys are rejected and the two configured keys are distinct.
- [ ] Confirm the Zalo process can reach only the exact Founder step-up endpoint and that an invalid service signature is rejected.
- [ ] Confirm the Founder service rejects requests from an untrusted TCP peer and does not trust forwarded headers.
- [ ] Confirm a valid Zalo session plus fresh Founder proof creates the durable one-to-one link, and an incorrect Founder secret fails.
- [ ] Confirm an unlinked Zalo session cannot obtain a Founder session; a linked session can obtain one only through the signed, one-time internal service request.
- [ ] Confirm the Founder service rechecks the active verified identity and current provisioned credential before issuing the session, and identity revocation blocks subsequent session resolution.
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
- Enable `ZaloAuthenticationProvider` in production, activate application `SecurityContext` capabilities, or grant recovery authority.
- Replace the need for a production Founder authority, independent identity governance, external audit retention, or a separately reviewed account-linking implementation.

Production enablement requires a separate documented approval after the staging checks, operational ownership, incident response, backup recovery, production Founder authority, and public reverse-proxy allowlist have been independently reviewed.

## 7. Windows M2 deployment specification — architecture locked, provisioning not approved

**Decision: two independent Windows services, each running under its own dedicated local service account.** This section records the approved target architecture. It is not an instruction to create accounts, grant rights, install services, create directories, write secrets, or change ACLs.

### 7.1 Service identities and process boundaries

| Property | Founder Auth | Zalo Auth |
|---|---|---|
| Windows service | Dedicated service, independent lifecycle | Dedicated service, independent lifecycle |
| Local account | Dedicated Founder Auth account; not shared | Dedicated Zalo Auth account; not shared |
| Default TCP bind | `127.0.0.1:5176` | `127.0.0.1:5179` |
| Entrypoint | `tools/founder-auth-server/start.ts` | `tools/zalo-auth-server/start.ts` |
| Primary private data | Founder credential, identity registry, session DB, step-up nonce DB | Zalo auth/session DB |
| Identity-registry access | Read/write as required by Founder registry implementation | Read-only, only when step-up/linking is enabled |
| Service-to-service access | Accepts authenticated signed requests from local Zalo service | Calls Founder over loopback using signed HMAC requests and durable nonces |

Requirements:

- Neither service account may be a member of local Administrators. Do not grant either account interactive-console or Remote Desktop logon.
- Grant only the service logon right required by Windows Service Control Manager. Do not add unrelated user rights or privileges. Confirm effective group membership and token privileges after provisioning; do not infer the final token from the account name.
- Do not run either Node process as the interactive administrator, LocalSystem, or the other service's identity.
- Each service must have its own service name, executable/launcher configuration, working directory, environment/secret injection boundary, recovery policy, and lifecycle. A failure or restart of one service must not intentionally restart the other.
- The current repository manifest describes both as bootstrap-managed development processes; it does not install or configure Windows services. A production SCM host/launcher and its shutdown/restart contract must be selected and reviewed before provisioning. Do not register `npm run` or the development bootstrap as an unattended production service without a separately tested launcher.

### 7.2 NTFS data and ACL matrix

Use a dedicated local fixed-volume data root outside the repository, web root, user profile, and synchronized folders. The following is a target access matrix, not a pre-approved path or ACL script.

| Data object | Founder Auth account | Zalo Auth account | SYSTEM / local Administrators | Recovery operator |
|---|---|---|---|---|
| Founder credential file | Read | No access | Platform administration | Controlled recovery only |
| Founder identity registry + SQLite sidecars | Read/write | Read-only when step-up/linking is enabled | Platform administration | Controlled recovery |
| Founder session DB + sidecars | Read/write | No access | Platform administration | Controlled recovery |
| Founder step-up nonce DB + sidecars | Read/write | No direct access | Platform administration | Controlled recovery |
| Zalo auth DB + sidecars | No access | Read/write | Platform administration | Controlled recovery |
| Zalo App Secret / step-up key material | Only the exact process that requires each key | Only the exact process that requires each key | Protected platform administration | Controlled recovery |

Additional constraints:

- The Founder and Zalo identities must not share a writable directory. Zalo's read-only access to the Founder identity registry is a deliberate, narrow exception; it must not extend to the Founder credential, session DB, or nonce DB.
- The Zalo identity-registry resolver must be tested against the actual SQLite journal mode and WAL/SHM behavior. If read-only Zalo access cannot open the registry and its required sidecars without write permission, stop and design a safe read-only access pattern; do not grant Zalo directory or database write access as a workaround.
- Apply explicit, reviewed NTFS DACLs to each directory, database, sidecar, credential, backup, and secret location. Verify effective access under both service identities, including inherited ACEs and reparse-point/symlink handling.
- The current Zalo `restrictWindowsSqliteAcl` helper resets inheritance and grants full control to the current process SID, SYSTEM, and local Administrators for the Zalo DB directory/file. This behavior is not a complete shared-registry ACL design. Do not point it at the shared Founder registry or use it to grant Zalo registry access.
- Backups must preserve confidentiality and be restorable without granting either service access to the other's private stores.

### 7.3 Environment and secret ownership

- Founder-only variables and files remain in the Founder service boundary: `MYSTICOS_FOUNDER_CREDENTIAL_FILE`, `MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH`, `MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH`, `MYSTICOS_FOUNDER_AUTH_ALLOWED_ORIGINS`, `MYSTICOS_FOUNDER_AUTH_TRUSTED_PROXY_ADDRESSES`, and `MYSTICOS_FOUNDER_AUTH_PORT`.
- Founder step-up material is shared only where the protocol requires matching key bytes: `MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY` and `MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY`. The Founder service additionally owns `MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH`; Zalo receives the exact loopback issuer URL in `MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL`.
- Zalo-only variables remain in the Zalo service boundary: `MYSTICOS_ZALO_APP_ID`, `MYSTICOS_ZALO_APP_SECRET_KEY`, `MYSTICOS_ZALO_REDIRECT_URI`, `MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS`, `MYSTICOS_ZALO_AUTH_TRUSTED_PROXY_ADDRESSES`, `MYSTICOS_ZALO_AUTH_PORT`, and `MYSTICOS_ZALO_AUTH_DB_PATH`.
- Zalo must also receive `MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH` when step-up is enabled, pointing to the same registry file but with read-only filesystem access.
- Never put secret values in source, repository `.env` files, command-line arguments, service display names, logs, or diagnostic output. The protected service-environment/secret-injection mechanism is still an implementation decision and must be selected before account provisioning. Environment variables visible to an interactive PowerShell process do not establish what an already-running service receives.

### 7.4 Logon, token, integrity, and privilege acceptance

Before either service is allowed to handle real authentication traffic, capture evidence under its actual service account:

1. Service logon succeeds using the dedicated local account and the account has no interactive/RDP logon path.
2. Token user SID is the expected dedicated account SID; enabled groups contain no Administrators membership; effective privileges contain no unapproved privilege additions.
3. Token integrity level is measured and recorded. Do not assume or force an integrity level until compatibility with Node, SQLite, the selected service launcher, and required data paths has been tested.
4. The service process cannot read the other service's private credential/session/nonce/DB objects. Zalo can read only the explicitly approved identity-registry objects and cannot modify the registry or its protected data.
5. Both listeners remain loopback-only; firewall and proxy tests confirm ports 5176/5179 are not externally reachable.
6. Graceful stop closes SQLite handles and sidecars; recovery/restart behavior is bounded and does not create restart loops or start the sibling service.

Do not add privileges such as debug, impersonation, assign-primary-token, increase-quota, or take-ownership unless a measured, documented dependency proves they are required and the security decision is separately approved.

### 7.5 Recovery and operational separation

- Configure independent SCM recovery actions for each service with bounded restart attempts/backoff and an operator-visible terminal failure state. Exact intervals, reset period, and escalation destination remain to be approved.
- A service crash must not trigger automatic credential rotation, database deletion/recreation, ACL broadening, or account recreation.
- Back up each service's data and secret recovery material under separately controlled access. Test restore to an isolated staging location before production use.
- Define an operator-controlled disable/revoke procedure for Zalo credentials and Founder credentials independently. Key rotation affecting the shared step-up protocol requires a coordinated maintenance window, but does not merge the service identities or data ownership.

### 7.6 Approval gates before provisioning

The following remain open and must be resolved before any privileged host change:

1. Exact Windows service launcher/SCM hosting mechanism and service names.
2. Exact local account names, password/secret lifecycle, and authorized account custodian.
3. Approved data-root path, volume characteristics, backup/restore owner, and retention.
4. Final per-object NTFS DACL, including the narrow read-only Zalo identity-registry requirement and SQLite WAL/SHM validation.
5. Protected environment/secret injection mechanism and key custody/rotation procedure.
6. Service logon right, effective token groups/privileges/integrity evidence, and independent recovery policy values.
7. Staging acceptance evidence for OAuth callback/TLS/proxy, Founder step-up, replay rejection, account-linking authority, backup/restore, and revocation.

**Current M2 evidence remains unchanged:** the read-only audit reported 0/8 Founder variables, 0/7 Zalo variables, no step-up keys, no matching Windows services, and no listeners on ports 5176/5179 in the audited PowerShell context. This is not proof that another process environment is empty, but it is sufficient to classify the audited configuration as not provisioned. No account, service, credential, directory, database, or ACL change is authorized by this specification.

## 8. Windows service host and secret delivery — preferred design, not yet implemented

### 8.1 Launcher decision

**Preferred implementation: one native .NET 10 Worker Service host per Node authentication service.** This is a deployment design recommendation; it does not authorize building, publishing, installing, or starting either service.

The repository entrypoints currently run through `tsx` scripts and the development bootstrap manifest marks Founder Auth and Zalo Auth as bootstrap-managed processes. They are not currently SCM-aware Windows service executables. Do not register the Node entrypoints, `npm.cmd`, or the development bootstrap directly with SCM and treat that as production supervision.

Build two separately configured host executables:

- `MysticOS.FounderAuth.Service.exe` — SCM service identity and child Node process dedicated to Founder Auth.
- `MysticOS.ZaloAuth.Service.exe` — SCM service identity and child Node process dedicated to Zalo Auth.

Target `.NET 10` on `win-x64`, using `Microsoft.Extensions.Hosting.WindowsServices` and `AddWindowsService`. Publish each as a self-contained single-file executable so the M2 host does not need a separately installed .NET runtime. The SDK is still required on the controlled build machine. The service host is a small supervisor only; business authentication, OAuth, sessions, SQLite, and protocol logic remain in the existing Node services.

**Framework baseline:** as of 2026-12-28, .NET 8 and .NET 9 reached end of support on 2026-11-10. .NET 10 is active LTS through 2028-11-14. Do not create a new production host targeting .NET 8 merely because another machine previously installed SDK 8.0.428. Verify M2 and build-host prerequisites independently.

Official references:
- https://learn.microsoft.com/dotnet/core/extensions/windows-service
- https://learn.microsoft.com/powershell/module/microsoft.powershell.management/new-service
- https://dotnet.microsoft.com/en-us/platform/support/policy

### 8.2 SCM registration and identity

Register each published host executable as its own `WIN32_OWN_PROCESS` service. Use the native `New-Service` cmdlet with an interactive `PSCredential` supplied at provisioning time (for example, obtained through `Get-Credential`) to bind the exact dedicated local service account. Do not put local-account passwords in scripts, command-line arguments, XML, environment variables, or source control. The service account name/password lifecycle remains subject to the approval gates in section 7.6.

- Stage the two services in Manual start mode until all acceptance checks pass. Production Automatic/Delayed Start is a later release decision.
- Install binaries under an administrator-controlled application directory. Service identities receive read/execute only; they must not be able to replace the host executable, Node runtime, or deployed JavaScript.
- Configure each service's failure recovery independently. A child Node process that exits unexpectedly must cause its own service host to terminate with a non-zero exit so SCM recovery can act. A planned SCM stop must remain a normal zero-exit shutdown.
- Use bounded restart attempts/backoff with a final stopped/manual state. Never configure reboot as an authentication-service recovery action.
- Do not declare Zalo as an SCM dependency on Founder if that would couple service lifecycle. The operational start order is Founder first, then Zalo; if Founder is unavailable, Zalo's Founder step-up/link handoff must fail closed while Zalo's independent OAuth process remains separately supervised.
- Do not install one shared supervisor service for both children. Each SCM service owns exactly one Node child and one service identity.

### 8.3 Child process contract

Each host must:

1. Use absolute paths for `node.exe`, the deployed JavaScript entrypoint, configuration, and working directory. Do not rely on a developer PATH or a mounted drive.
2. Use `ProcessStartInfo` with shell execution disabled and a structured argument list. Do not invoke `npm.cmd`, PowerShell command strings, or `cmd.exe` in the production process chain.
3. Launch the compiled JavaScript deployment artifact, not the TypeScript source through the development-only `tsx` dependency. Build and verify isolated production artifacts for each service before deployment.
4. Construct a minimal child environment from an explicit allowlist. Do not inherit the interactive administrator's environment or dump the environment for diagnostics.
5. Redirect stdout/stderr to a protected, bounded log destination. Never log App Secret Key, Founder credential content, service keys, cookies, OAuth codes, access tokens, or environment values.
6. On SCM stop/shutdown, send Node a graceful termination signal and wait for its existing shutdown handler to close HTTP and SQLite resources. Only after a bounded timeout may the host terminate the child process tree; that forced path must be logged as a shutdown failure.
7. Treat any unexpected child exit (including an unexpected zero exit while the service was meant to remain active) as a service failure. Do not silently leave a running but unserviced host.
8. Never stop, restart, or reconfigure the sibling service as a side effect of child failure or recovery.

### 8.4 Application secret delivery

Do not place secret values in `New-Service` binary paths, SCM registry environment values, machine-wide environment variables, command-line arguments, plaintext service XML, `.env` files, or logs.

Preferred candidate for staging evaluation:

- Store each service's secret payload in its own DPAPI-protected file using Windows `DataProtectionScope.LocalMachine`, plus a strict NTFS DACL granting read access only to that service account and the designated platform recovery principals.
- The corresponding .NET host reads and decrypts its own payload in memory, validates required fields, and passes only the required values to its Node child process environment. Do not persist plaintext after provisioning.
- Produce separate encrypted payload files for Founder and Zalo even where the protocol requires the same logical step-up signing/service key bytes. Each service account must be unable to read the other's encrypted payload or private files.
- Keep non-secret path/port/origin configuration separate from secret material. Validate the exact environment variable names against the Node entrypoints before producing a payload.
- Make provisioning and rotation an explicit privileged operation with backup/recovery and redacted output. Never print secret values or encoded DPAPI blobs to the terminal.

**DPAPI limitation:** LocalMachine scope binds protected data to the computer, not to one service SID. Microsoft documents that any process on that computer can unprotect the blob if it can obtain the ciphertext. Therefore the per-service NTFS DACL is a mandatory confidentiality boundary; DPAPI LocalMachine alone is not service-identity isolation and does not protect against a local administrator. A CurrentUser DPAPI variant may be evaluated only after service-account profile loading and recovery behavior are explicitly tested.

Official reference:
- https://learn.microsoft.com/dotnet/api/system.security.cryptography.dataprotectionscope

### 8.5 Founder identity registry read-only exception

The current `SqliteFounderIdentityReadOnlyResolver` opens the registry with `DatabaseSync(..., { readOnly: true })`, sets `PRAGMA query_only = ON`, validates the expected schema, and verifies the audit hash chain. It does not create the database, migrate the schema, or change journal mode.

The resolver's source comment explicitly requires the writable Founder owner to keep WAL sidecars available when Zalo opens the registry. Therefore the final NTFS design must grant Zalo only the minimum read/traverse access needed for the existing registry, WAL, and SHM artifacts. Do not grant Zalo write access to the Founder data directory or registry as a workaround. Prove this against the actual M2 SQLite journal mode and Node runtime in isolated staging before accepting the ACL design.

### 8.6 Launcher and secret-host acceptance gates

Before any SCM installation or credential provisioning:

1. Read-only inventory of M2 Windows edition/build/architecture, installed .NET SDK/runtime, Node executable path/version, and npm version.
2. Build both .NET 10 host executables on a controlled build machine; verify signatures/hashes and reproducible deployment manifest.
3. Test each host in an isolated workspace with a synthetic non-secret environment and temporary SQLite data.
4. Verify SCM start/stop/shutdown, Node child PID ownership, process-tree cleanup, unexpected child exit → non-zero host exit → bounded SCM recovery, and no sibling-service restart.
5. Verify DPAPI decrypt succeeds only for the intended service path under the intended service account; verify the other service identity is denied by NTFS ACL; verify plaintext is not present in files, arguments, logs, or machine-wide environment.
6. Verify the Founder registry read-only/WAL/SHM access without granting write rights to Zalo.
7. Verify both Node services bind only to loopback and run under their exact expected local account SIDs.

**Current status:** native service hosts are not implemented; .NET 10 availability on M2 is not verified; no services/accounts/credentials/DPAPI blobs/ACLs have been provisioned. The preferred design does not change the approved architecture of two independent services and two independent local service accounts.

## 9. M2 prerequisite audit — 2026-12-28

Read-only terminal evidence supplied from `T:\MysticOs Máy 2\ui\command-center`:

| Item | Observed result | Assessment |
|---|---|---|
| Node executable | `C:\Program Files\nodejs\node.exe` | Present |
| Node version | `v24.18.0` | Matches repository engine requirement |
| npm executable | `C:\Program Files\nodejs\npm.cmd` | Present |
| npm version | `11.16.0` | Matches repository packageManager requirement |
| .NET executable | `C:\Program Files\dotnet\dotnet.exe` | Present |
| .NET SDK | `8.0.428` only | .NET 10 SDK prerequisite NOT MET |
| .NET runtimes | `Microsoft.NETCore.App 8.0.34`, `Microsoft.AspNetCore.App 8.0.34`, `Microsoft.WindowsDesktop.App 8.0.34` | No .NET 10 runtime/SDK observed |
| Windows edition/build | OS identification line was not present in the supplied output excerpt | NOT VERIFIED |

As of this audit date, Microsoft's official .NET download page lists .NET 10 SDK `10.0.405` and runtime patch `10.0.16`, released 2026-12-08. .NET 10 is the supported LTS target; .NET 8 reached end of support on 2026-11-10. Keep the installed .NET 8 components untouched until any dependent software is inventoried; their presence does not satisfy the new host's .NET 10 build prerequisite.

**Windows compatibility is a separate blocking check:** Microsoft's current Windows installation matrix states that modern .NET 10 support on Windows 10 is limited to LTSC and Enterprise editions; it lists supported Windows 10 LTSC/Enterprise releases, Windows 11 editions, and supported Windows Server releases. Therefore, do not install the .NET 10 SDK on M2 until its exact Windows edition, release, build, and architecture have been confirmed against the official matrix. If M2 is Windows 10 Pro, .NET 10 is not listed as a supported OS configuration; use a supported Windows build host/target OS or revisit the service-host platform decision rather than treating installation success as support acceptance.

Official evidence (checked 2026-12-28):
- .NET 10.0 download and SDK patch: https://dotnet.microsoft.com/en-us/download/dotnet/10.0
- .NET support lifecycle: https://dotnet.microsoft.com/en-us/platform/support/policy
- Windows OS compatibility and installation guidance: https://learn.microsoft.com/dotnet/core/install/windows

No SDK/runtime was installed or removed, no service or process was changed, and no project source or active runtime was modified by this audit.

## 10. M2 Windows 11 26H2 identification — 2026-12-28 (supersedes OS NOT VERIFIED in section 9)

Additional read-only PowerShell output supplied from M2 confirms:

| Item | Exact observed value |
|---|---|
| Product | Microsoft Windows 11 Home Single Language |
| Version | 10.0.26300 |
| Display version | 26H2 |
| Build | 26300 |
| Architecture | 64-bit |
| OperatingSystemSKU | 100 |
| EditionID | CoreSingleLanguage |

Microsoft's Windows release-health page lists Windows 11 26H2, build family 26300, as a General Availability Channel release beginning 2026-09-29. The support lifecycle table lists Home/Pro update support through 2028-10-10. This confirms the supplied product/version/build is consistent with the official Windows 11 26H2 release; do not classify this host as Windows 10 or apply Windows 10 LTSC/Enterprise restrictions.

**.NET 10 compatibility remains NOT VERIFIED, not FAIL:** Microsoft's currently published .NET 10 supported-OS matrix enumerates Windows 11 26H1, 25H2, and 24H2 (plus selected 23H2 Enterprise/Education editions), but does not yet enumerate Windows 11 26H2. The supported-OS source was last updated 2026-09-28, one day before the Windows 11 26H2 GA availability date. The omission therefore leaves a documentation gap; it is not evidence that .NET 10 cannot execute on 26H2. Do not claim formal vendor support until Microsoft updates the matrix or provides an explicit compatibility statement.

The SDK inventory remains unchanged: only .NET SDK 8.0.428 / runtime 8.0.34 were observed. Do not install .NET 10 solely on the assumption that the OS build match proves compatibility. The next safe step is to verify the supported-OS matrix again at implementation time and, if still omitted, obtain a documented Microsoft compatibility statement or use a supported Windows 11 release for the service-host target before deployment acceptance. A self-contained publish removes the target machine's shared-runtime prerequisite but does not itself establish OS vendor support.

Official sources checked 2026-12-28:
- Windows 11 supported client versions and lifecycle: https://learn.microsoft.com/windows/release-health/supported-versions-windows-client
- Windows 11 release information / 26H2 build 26300: https://learn.microsoft.com/en-us/windows/release-health/windows11-release-information
- .NET 10 supported OS matrix: https://github.com/dotnet/core/blob/main/release-notes/10.0/supported-os.md
- .NET 10 SDK 10.0.405 / runtime 10.0.16: https://dotnet.microsoft.com/en-us/download/dotnet/10.0

No .NET SDK/runtime was installed or removed; no services, accounts, credentials, DPAPI data, directories, ACLs, or active processes were changed.

## 12. M2 service-wrapper implementation decision — WinSW .NET Framework build

**This section supersedes the earlier .NET 10 Worker Service preference in section 8 for M2.** The repository's existing Windows 11 Operations Manager architecture already calls for a pinned WinSW wrapper; use that established SCM adapter rather than introducing a second custom service manager.

### 12.1 Selected candidate

- Wrapper: WinSW stable 2.x, release `v2.15.0`, release commit `944f999` (GitHub reports the tag commit as verified/signed).
- Distribution: official release asset `WinSW.2.15.0.nupkg`.
- Pinned package SHA-256: `98e240169dcfe1a918fb19c0aa31e8eecef32c0df09d7a7112cc2b349ce8d09e`.
- Executable inside package: `lib/net462-full/WinSW.NET462.exe`.
- Target framework: `.NET Framework 4.6.2` (`net462`); M2 Windows 11 26H2 is expected to have .NET Framework 4.8.1 as an in-place compatible runtime, subject to the host registry check below.
- Scope: only `MysticOS-FounderAuth` and `MysticOS-ZaloAuth` in this Zalo workstream. Each receives its own renamed copy of the wrapper, XML configuration, service identity, Node process, data boundary, logs, and independent SCM recovery policy.

The upstream WinSW v2.15.0 NuGet specification explicitly maps the .NET Framework executable to `lib/net462-full/WinSW.NET462.exe`; its project targets `net462` and `net8.0-windows`. Do **not** use `tools/WinSW-x64.exe` for this host: that self-contained asset is the .NET 8 target, which is out of support since 2026-11-10. Do not use a Debug executable. The official stable release and NuGet asset hash are pinned in `config/windows-services.manifest.json`; validation tests reject a substitution with the .NET 8 executable or a different package digest.

Official upstream evidence:
- Release v2.15.0 and asset checksums: https://github.com/winsw/winsw/releases/tag/v2.15.0
- Versioned NuGet specification identifying the `net462-full` executable: https://raw.githubusercontent.com/winsw/winsw/v2.15.0/WinSW.nuspec
- Versioned project targets: https://raw.githubusercontent.com/winsw/winsw/v2.15.0/src/WinSW/WinSW.csproj
- .NET 8 end-of-support report in WinSW project: https://github.com/winsw/winsw/issues/1555
- .NET Framework 4.8.1 is included from Windows 11 22H2 onward: https://learn.microsoft.com/en-us/dotnet/framework/install/on-windows-and-server

### 12.2 Host compatibility gate

M2 is confirmed as Windows 11 Home Single Language 26H2 x64, build 26300. The .NET 10 Worker Service path remains unused because the current published .NET 10 OS matrix does not yet list 26H2. That is a vendor-support documentation gap, not proof of runtime incompatibility.

WinSW's `net462` build has a separate and appropriate framework prerequisite. Before staging the wrapper, verify the actual .NET Framework release value on M2:

- Registry key: `HKLM:\SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full`
- Value: `Release` (REG_DWORD)
- Minimum accepted value: `533320` (4.8.1 or later).

Microsoft documents the Release DWORD detection method and minimum threshold. Do not infer the registry value from Windows edition/build; verify it. No .NET 10 SDK installation is required for the WinSW .NET Framework executable.

Official detection reference: https://learn.microsoft.com/en-us/dotnet/framework/install/how-to-determine-which-versions-are-installed

### 12.3 SCM account and XML policy

- Keep the two service definitions fully independent. Do not create one shared parent service or register the development bootstrap as a production service.
- Use WinSW's interactive installer option `install /p` to enter the pre-created dedicated local service account and password at the protected provisioning console. The WinSW v2.15.0 installation guide documents the `/p` prompt.
- Do not include a `<serviceaccount>` password in XML, do not pass a password in command-line arguments, and do not put credentials into an environment file or service manifest.
- The service accounts must be provisioned separately and explicitly before registration; wrapper installation does not approve account creation, group membership, user-right assignment, or NTFS ACLs.
- Keep staging start mode Manual. Keep recovery policy unset until crash/restart behavior and the chosen bounded recovery sequence are tested and approved.
- WinSW v2.15.0 added `requiredPrivileges`. Apply an allowlist only after collecting each service's real token and proving the minimum required privilege set; do not guess the list or grant extra privileges to make startup pass.
- Store no secret values in XML `<env>` elements. A protected per-service secret bootstrap is a separate requirement before production launch. The earlier section 8 DPAPI proposal is not implemented or approved for use yet.

Versioned upstream configuration and install references:
- https://raw.githubusercontent.com/winsw/winsw/v2.15.0/doc/installation.md
- https://raw.githubusercontent.com/winsw/winsw/v2.15.0/doc/xmlConfigFile.md

### 12.4 Graceful-stop contract

WinSW v2 sends Ctrl+C to a console process and, by default, waits up to 15 seconds before forcibly terminating it; `<stoptimeout>` changes that wait. Both Node entrypoints already register SIGINT/SIGTERM handlers that close HTTP resources and SQLite stores. This source-level match is promising but is **not** runtime acceptance.

Before any staging service is enabled:
1. Verify WinSW Stop sends a signal that the Node process actually receives under the Windows service session.
2. Verify Founder and Zalo each close their HTTP server and SQLite DB/WAL handles before the timeout.
3. Verify no forced termination occurs on the normal shutdown path.
4. Set and test an explicit stop timeout based on observed shutdown duration.
5. Verify a child process crash is reflected as a service failure and affects only its own service.
6. Verify bounded SCM recovery and a stable stopped/manual terminal state after the approved retry budget.

### 12.5 Production Node artifact remains a blocker

The current npm scripts launch TypeScript through `tsx`, which is a development dependency. Do not use `npm run founder:auth-server`, `npm run zalo:auth-server`, or `tsx` as the final production service command.

Before writing service XML, build a dedicated production artifact for the two entrypoints with the TypeScript compiler, preserving the relative ESM output structure and a generated `package.json` with `"type": "module"`. The reviewed import closure for both service entrypoints and their `auth-contracts` dependencies uses Node built-ins and repository-local modules; no third-party runtime package import was found in that closure. Node 24.18.x is then the runtime. Verify the emitted tree and start/stop behavior from an isolated deployment directory before staging.

The protected secret bootstrap must inject only the variables owned by that service. Do not pass secret material through WinSW XML, arguments, logs, or repository files. Founder and Zalo must continue to have distinct secret payloads; the shared step-up protocol keys are copied only to the two service boundaries where the protocol requires matching values.

### 12.6 Current implementation boundary

Committed staging changes:
- `config/windows-services.manifest.json` now pins WinSW 2.15.0 NuGet package digest, .NET Framework executable path, x64 architecture, and Founder/Zalo-only scope.
- `scripts/validate-windows-service-manifest.mjs` validates the exact adapter pin, the non-installable state, interactive account prompt policy, and the no-password-in-XML rule.
- `tools/ops/windows-service-manifest.test.ts` includes regression cases for wrapper substitution and secret-in-XML regressions.

Still NOT DONE:
- Verify the .NET Framework Release DWORD on M2.
- Stage/extract the official NuGet package and verify its SHA-256 on the controlled staging machine, then verify the executable's Authenticode signature and file version.
- Build and test the production Founder/Zalo ESM artifacts.
- Design/test the per-service DPAPI secret bootstrap.
- Produce service XML only after release/data paths and service identity names are reviewed.
- Perform staging-only WinSW install/start/stop acceptance after the service accounts, secret paths and ACLs are separately approved.

No WinSW package was downloaded or executed; no account, service, secret, directory, ACL, or active M2 process was changed by this decision.


## 12.7 M2 isolated ESM and WinSW package verification — 2026-12-28

The following non-installing acceptance checks were completed in the isolated `MysticOS-WinSW` workspace:

- Founder Auth and Zalo Auth production ESM compilation: **PASS**; both emitted entrypoints passed `node --check`.
- Emitted output: 28 JavaScript files; relative import closure complete; zero external runtime imports: **PASS**.
- Both emitted JavaScript entrypoints started under Node 24.18.0 with synthetic-only configuration and temporary SQLite/credential files. `/_ops/live` and `/_ops/ready` each returned HTTP 200; both test processes exited and temporary files were cleaned: **PASS**.
- Official WinSW 2.15.0 NUPKG SHA-256 matched the pinned digest `98e240169dcfe1a918fb19c0aa31e8eecef32c0df09d7a7112cc2b349ce8d09e`. Extracted `lib/net462-full/WinSW.NET462.exe` file version is `2.15.0.0`; product version is `2.15.0+944f999ca21ead4f0268f2934c6a704701565bba`.
- Extracted EXE Authenticode status: **NotSigned**; no signer certificate. Upstream GitHub release marks commit `944f999` verified/signed and publishes the matching NUPKG checksum. This validates the package against the pinned release asset but does not provide an Authenticode signature for the executable.

### SCM stop gate remains open

WinSW v2's documented default stop behavior attempts Ctrl+C for a console process, waits up to 15 seconds, then may forcibly terminate it. The Node isolated harness's SIGTERM cleanup does not prove that WinSW delivers Ctrl+C to the child in a Windows service session or that HTTP and SQLite resources close before timeout. This requires a separately authorized isolated SCM service-session test.

No WinSW command was executed, no service XML was installed, and no service account, secret, ACL, production database, or active M2 service was changed. Keep staging and production installation unauthorized; manifest flags remain false. The two-service identity and data-separation architecture remains unchanged.


## 12.8 M2 isolated WinSW SCM stop acceptance — 2026-12-28

The authorized temporary Windows service-session probe now verifies WinSW 2.15.0 stop mechanics:

- **Graceful Ctrl+C:** Node received Ctrl+C, closed the HTTP listener and exited cleanly; measured **1.02 s**.
- **Configured timeout:** the corrected retry waited for Node readiness, then Node logged receipt of Ctrl+C and deliberately ignored it. With <stoptimeout>5sec</stoptimeout>, WinSW logged child-process termination and completion. Measured stop duration: **5.55 s**.
- Retry service uninstall and child-process absence checks passed. Evidence logs were retained in C:\ProgramData\MysticOS-WinSW-Probe-268f70f891d7\retry-de3a1954.
- The initial, pre-readiness timeout attempt was inconclusive and is excluded. Its original probe directory remains on disk; diagnostic evidence found no matching service or probe process at that check.

This closes only the isolated wrapper/SCM signal and timeout mechanics gate. The probe did not use the approved dedicated Founder/Zalo local service identities and did not exercise production ESM service entrypoints, DPAPI secret delivery, production service XML, ACLs, SQLite shutdown/restore, independent recovery, OAuth callback/TLS/proxy, or live Founder↔Zalo linking. Production remains blocked. Do not change installAuthorized=false or productionActivationAuthorized=false based on this test. No production service/account/secret/data/ACL or active M2 process was changed.


## 12.9 M2 per-service DPAPI secret bootstrap design — 2026-12-28

Created the detailed candidate specification at `docs/WINDOWS_SERVICE_SECRET_BOOTSTRAP_DESIGN.md`. It is source-grounded and remains **recommended, pending approval and isolated implementation tests**; it does not authorize secret/account/ACL provisioning or service installation.

Key design points:
- Use a small .NET Framework console bootstrap host as WinSW's direct child. It unprotects only its own machine-DPAPI payload under the dedicated service account and starts the absolute Node ESM entrypoint with a minimal allowlisted environment. No secret enters XML, argv, global environment, plaintext file, or logs.
- Separate Founder and Zalo DPAPI payloads and directories. Founder stores only its optional step-up key pair; Zalo stores its required App Secret plus its own copy of the same step-up key pair when enabled. The two shared logical keys remain distinct from one another and must match across the two payload copies.
- Candidate DPAPI scope is LocalMachine with per-service entropy. Microsoft documents that any process on the machine can unprotect LocalMachine data, so the per-service NTFS DACL is a mandatory boundary. CurrentUser DPAPI is not selected until service-profile and password-rotation recovery behavior are tested.
- The Founder credential file remains its existing verifier record and separate protected data object; it is not copied into the DPAPI payload. The current Node store skips POSIX mode enforcement on Windows, so its explicit NTFS DACL remains mandatory.
- **Nested stop ordering — corrected candidate:** WinSW 2.15.0 parent-first mode signals the host on the shared console before traversing child processes. The host defers its own Ctrl+C while Node is running, while Node handles the same console event and closes HTTP/SQLite. The v3.1 test with `<stopparentprocessfirst>false</stopparentprocessfirst>` failed: WinSW terminated a console-associated descendant before Node, then Node could not attach to the console and was force-killed without SIGINT. Retest with `<stopparentprocessfirst>true</stopparentprocessfirst>` is pending; the host marker must be read from WinSW `.out.log`, not `.wrapper.log`. No nested SCM/SQLite close acceptance has passed yet.

Required next gate is isolated build/test of the host and its nested WinSW→host→Node process tree using synthetic-only secrets and temporary SQLite data. Production stays blocked; manifest authorization flags remain false.


## 12.10 M2 nested WinSW host/Node signal-order correction — 2026-12-28

The v3.1 nested SCM probe supplied the first process-tree evidence. The profile and payload passed, Node started, the synthetic Zalo secret check passed, the parent sentinel was absent, and SQLite entered WAL mode. On SCM stop, however, the XML setting `stopparentprocessfirst=false` caused WinSW to terminate a console-associated descendant before Node. The subsequent Node stop log reported that WinSW could not attach to the console ("No process is on the other end of the pipe"); Node was force-terminated without logging SIGINT or closing/checkpointing SQLite. This run is **FAIL**, not graceful acceptance.

The revised candidate is parent-first (`stopparentprocessfirst=true`): WinSW sends Ctrl+C to the shared console first; the host's CancelKeyPress handler defers host exit while the Node child is running; Node handles SIGINT and closes its HTTP/SQLite resources; the host then exits. The v3.2 harness also reads the host deferral marker from the WinSW stdout `.out.log` rather than the wrapper debug log. This is a testable hypothesis, not yet a pass. Require both graceful SQLite close and ignored-signal timeout/no-orphan evidence before closing the nested SCM gate.


## 12.10.1 Nested SCM acceptance update — 2026-12-28

The corrected v3.3 isolated WinSW → bootstrap host → Node process-tree acceptance is **PASS for mechanics** (test identity: `NT AUTHORITY\LocalService` only).

- Graceful path: `Graceful_NESTED_SCM_PASS=PASS`; SCM stopped in 1.33 s; SQLite recovery and exact test-service uninstall passed.
- Timeout path: Node received and intentionally ignored SIGINT; WinSW force-terminated the process tree; SCM stopped in 5.87 s; SQLite recovery and exact test-service uninstall passed.
- Aggregate: graceful SQLite close, timeout force-kill, no orphan process, and `NESTED_SCM_ALL_TESTS` all PASS.
- The prior v3.2 timeout evidence was also checked: app-secret synthetic check passed, parent sentinel was absent, SIGINT was received/ignored, host and Node were terminated, and SQLite recovery passed. Its exact stopped test service was uninstalled; evidence was retained.

This closes only the nested process mechanics test. Actual Founder/Zalo dedicated service accounts and their SID-specific ACL allow/deny behavior remain **NOT TESTED**. No account, real secret, production ACL, service installation, or production activation is authorized by this result. The manifest remains non-installable and production activation remains disabled.

## 12.11 Dedicated service-account provisioning and synthetic DACL probe — 2026-12-28

The operator explicitly authorized creation of separate M2 local service identities and assignment of `SeServiceLogonRight`. The observed results are:

- `MysticOSFounderSvc` — SID `S-1-5-21-3057113196-2164262938-3280137893-1022`; Enabled=True; not in local Administrators; service-logon-right grant PASS.
- `MysticOSZaloSvc` — SID `S-1-5-21-3057113196-2164262938-3280137893-1023`; Enabled=True; not in local Administrators; service-logon-right grant PASS.

The operator separately approved temporary SCM probe services using synthetic fixtures and exact-service cleanup. The first probe script did not execute: PowerShell rejected it at parse time on the cleanup interpolation `"$serviceName:..."`. The run also exposed a report-path defect: the script targeted the parent `Results` directory although write permission was granted only to each role-specific child directory. Path-bearing SCM arguments must be quoted where the root path contains spaces.

Accordingly:
- Dedicated local account creation and service-logon-right assignment: **PASS**.
- Temporary dedicated-account probe service execution: **NOT RUN**.
- Token SID verification under these identities and all DACL allow/deny checks: **NOT TESTED**.
- Production OAuth, DPAPI secret delivery, production service installation, production data ACLs and activation: **NOT AUTHORIZED / NOT VERIFIED**.

The previously accepted nested WinSW → host → Node mechanics remain limited to `NT AUTHORITY\LocalService`. They do not establish that the actual Founder/Zalo accounts can launch the host or that cross-service access is denied.

Next step is to prepare a complete corrected probe script, review its exact scope, then execute only the two approved temporary services. Keep the production install and activation manifest flags false. No production secret, service, data, ACL, or active Caddy/Vite process was changed by this probe attempt.

## M2 dedicated service identity and synthetic DACL probe — 2026-12-29

The approved M2 synthetic-only probe is now **PASS** under both dedicated local service accounts:

- `MysticOSFounderSvc`: observed token SID `S-1-5-21-3057113196-2164262938-3280137893-1022`; `Founder_TOKEN_AND_DACL=PASS`; `OVERALL=PASS`.
- `MysticOSZaloSvc`: observed token SID `S-1-5-21-3057113196-2164262938-3280137893-1023`; `Zalo_TOKEN_AND_DACL=PASS`; `OVERALL=PASS`.
- Aggregate `SYNTHETIC_DACL_PROBE=PASS`.
- Both exact temporary services were removed: `MysticOSFounderDaclProbe_REMOVED=PASS`, `MysticOSZaloDaclProbe_REMOVED=PASS`.

The tested matrix includes own-payload read and write/create denial, cross-service payload denial, Founder private credential/session/nonce fixture isolation, Zalo synthetic SQLite DB/WAL/SHM file isolation, and Zalo read-only access to the synthetic Founder identity registry.

Evidence is retained on M2 at:
`C:\ProgramData\MysticOS Synthetic DACL Probe e3be2bdbcbd84be0a895c460d0f407be`.

This result validates only the synthetic NTFS access boundary under the actual dedicated account tokens. SQLite file access is not SQLite transaction/recovery validation. Production secrets, production data ACLs, DPAPI payload creation/rotation, production service installation/activation, live OAuth, and real account linking remain NOT VERIFIED / NOT AUTHORIZED. Do not change either production authorization flag. Separate no-orphan-process verification was not present in the supplied output.

### M2 follow-up cleanup audit — 2026-12-29

A subsequent read-only audit closed the cleanup verification that was previously marked not reported:

- Founder retained report: expected SID matches, `OVERALL=PASS`, zero failure lines.
- Zalo retained report: expected SID matches, `OVERALL=PASS`, zero failure lines.
- `PROBE_SERVICES_ABSENT=PASS`.
- `PROBE_PROCESS_ABSENT=PASS`.

Both exact temporary SCM service entries and all matching probe processes are absent. This supersedes the prior statement that no-orphan-process verification was not present in the original probe output. The synthetic dedicated-account NTFS boundary and cleanup gates are now **PASS**; no probe was rerun.

Evidence remains at `C:\ProgramData\MysticOS Synthetic DACL Probe e3be2bdbcbd84be0a895c460d0f407be`. This does not change production authorization or establish real secret/DPAPI, SQLite recovery, OAuth or production service acceptance.
