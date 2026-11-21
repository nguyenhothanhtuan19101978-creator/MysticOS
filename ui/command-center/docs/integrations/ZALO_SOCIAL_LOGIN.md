# MysticOS Zalo Social Login (OAuth V4)

This integration is for a **personal Zalo account** through Zalo Social API. It is not Zalo Official Account (OA), ZNS, or Mini App authentication.

## What is implemented

- Server-side Zalo OAuth V4 authorization-code exchange with PKCE.
- Cryptographically random, one-time `state` bound to an HttpOnly browser cookie.
- Exact callback URL and Origin allowlists; reverse-proxy peer allowlisting.
- Server-side call to `GET https://graph.zalo.me/v2.0/me?fields=id,name,picture`.
- Opaque HttpOnly/Secure/SameSite=Lax session cookie; only public profile fields reach React.
- OAuth state and sessions are stored in a persistent SQLite database; state consumption and session revocation are shared atomically by processes on the same host.
- Optional Vite development/preview proxy and bootstrap-managed local Node process.
- A small Zalo login/profile control in the MysticOS shell.

The App Secret Key and Zalo access token are never exposed to browser code. The current slice intentionally discards provider tokens after profile retrieval because it implements sign-in/profile only, not long-lived Zalo API access.

### Account linking status

The account-linking and linked-Founder-session handoff are implemented locally and documented in [ZALO_ACCOUNT_LINKING_DESIGN.md](./ZALO_ACCOUNT_LINKING_DESIGN.md). A user with an active Zalo session confirms the one-to-one link by re-entering the Founder secret. After linking, a separate explicit action requests a Founder session through a signed, one-time server-to-server exchange. The login control then passes the HttpOnly Founder session through `ZaloLinkedFounderSessionSource` and the existing asynchronous `FounderAuthenticationRuntime` → `FounderAuthenticationGateway` → `FounderAuthenticationActivation` path. The runtime accepts only the exact Founder identity returned by the server and activates a `SecurityContext` with the existing least-privilege `EVIDENCE_READ` capability. Ordinary Zalo profile login alone remains unauthenticated for MysticOS. Both services and their distinct step-up keys must be configured before the local flow is usable.

For the operational requirements of the optional Founder ↔ Zalo step-up exchange (process supervision, secret separation, SQLite protection, reverse proxy, backup/restore, and incident response), see [ZALO_FOUNDER_STEP_UP_OPERATIONS_RUNBOOK.md](./ZALO_FOUNDER_STEP_UP_OPERATIONS_RUNBOOK.md). The runbook is guidance only and does not authorize production enablement.

### MysticOS identity boundary (important)

A successful Zalo Social API login establishes a server-side Zalo browser session and exposes the limited public Zalo profile to the login control. A separate Founder-secret confirmation creates a durable identity link. Only after that link exists can the user explicitly request a Founder session; ordinary Zalo login alone does not authenticate MysticOS. The linked Founder session is checked by the same-origin Founder session endpoint and adapted into the existing Founder runtime. The runtime rejects an identity mismatch or an identity that is not marked as a verified Founder, then activates only the existing `EVIDENCE_READ` capability.

The synchronous `ZaloAuthenticationProvider` remains a deny-by-default boundary placeholder; it is not used to authenticate a browser-supplied Zalo credential. The linked-login path instead uses the asynchronous `FounderAuthenticationSource` contract, with the browser sending only its same-origin HttpOnly session cookie automatically. The Founder server resolves that cookie, rechecks the provisioned credential and active verified registry identity, and returns the canonical Founder ID. The existing `FounderAuthenticationGateway` then requires an exact match with the current Founder `SecurityContext` identity before activation. This path deliberately does not make the synchronous `AuthenticationService` trust Zalo profile data; names, avatars, and Zalo IDs never grant roles or capabilities.

## Zalo Developer Portal

1. Open the MysticOS app in Zalo Developers.
2. Configure the **Login / Social API callback URL** to the exact public HTTPS URL:
   `https://YOUR_PUBLIC_HOST/__mysticos/zalo/callback`
3. Ensure this is the Social API login callback setting, not an OA callback or OA permission page.
4. Do not add a fake domain or use localhost as the registered callback. Zalo must be able to redirect to the public HTTPS URL.

The callback configured in the portal must exactly match `MYSTICOS_ZALO_REDIRECT_URI`.

## Environment variables

Set these in the local process environment or the deployment secret manager. Do not commit a real `.env` file or paste the App Secret Key into chat.

```dotenv
MYSTICOS_ZALO_APP_ID=YOUR_NUMERIC_APP_ID
MYSTICOS_ZALO_APP_SECRET_KEY=YOUR_APP_SECRET_KEY
MYSTICOS_ZALO_REDIRECT_URI=https://YOUR_PUBLIC_HOST/__mysticos/zalo/callback
MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS=https://YOUR_PUBLIC_HOST
MYSTICOS_ZALO_AUTH_TRUSTED_PROXY_ADDRESSES=127.0.0.1
MYSTICOS_ZALO_AUTH_PORT=5179
# Optional; defaults to data/zalo-auth/auth.sqlite
MYSTICOS_ZALO_AUTH_DB_PATH=C:\\MysticOSData\\zalo-auth\\auth.sqlite
```

- `MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS` is a comma-separated list of exact origins. Include the callback/frontend origin. HTTP is accepted only for loopback development origins.
- `MYSTICOS_ZALO_AUTH_TRUSTED_PROXY_ADDRESSES` is a comma-separated list of literal IP addresses of the reverse proxy as observed by the Node socket. Include the local loopback address used by the proxy. Hostnames and CIDRs are rejected.
- The service binds only to `127.0.0.1`; do not expose port 5179 directly to the Internet.

## Local development

When all required Zalo variables are present, the existing `npm run dev` bootstrap starts the Zalo auth server on loopback port 5179 and enables a Vite proxy for `/__mysticos/zalo/*`. When none are present, the service is skipped. Partial configuration fails closed.

For linked Founder sign-in, configure the complete Founder Auth environment as well: `MYSTICOS_FOUNDER_AUTH_ALLOWED_ORIGINS`, `MYSTICOS_FOUNDER_AUTH_TRUSTED_PROXY_ADDRESSES`, `MYSTICOS_FOUNDER_CREDENTIAL_FILE`, `MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH`, `MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH`, `MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY`, `MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY`, and `MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH`. The Zalo service also needs `MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL`, normally `http://127.0.0.1:5176/__mysticos/founder-auth/zalo-step-up` for the default local port. Keep the two base64url keys distinct and provision them out of band; never place them in `VITE_*` variables.

When the complete Founder configuration is present, the bootstrap runs the read-only `founder:auth:check` preflight, starts Founder Auth on loopback before Zalo Auth, and enables the Vite proxy for `/__mysticos/founder-auth/*`. The proxy toggle is set by the bootstrap itself. The preflight never provisions credentials or identities, creates keys, or changes registry data. If the Founder configuration is absent, the Founder service and its proxy remain disabled; a partial configuration fails closed.

The Zalo callback remains HTTPS and must be reachable by Zalo. A localhost frontend is not a substitute for a public callback URL.

Useful commands from `ui/command-center`:

The Zalo auth test suite includes HTTP-level lifecycle coverage against an ephemeral loopback server and a temporary SQLite database. It verifies state-bound login/callback, cookie security attributes and clearing, session lookup/revocation/expiry, replay and PKCE rejection, rate limits, and a controlled `503` when persistent storage becomes unavailable. Provider calls are stubbed; these tests do not require real Zalo credentials or contact Zalo.

```powershell
npm run mysticos:bootstrap:check
npm run test:zalo-auth
npm run build
```

## Pre-deployment security checklist

Run `npm run mysticos:bootstrap:check` after setting the Zalo environment variables. The preflight validates the same core configuration constraints as service startup: numeric App ID, 16–1024 character App Secret Key, canonical HTTPS callback URL, exact allowed origins (with HTTP limited to loopback development), literal normalized proxy IP addresses including the local loopback proxy, persistent SQLite path, and decimal TCP port range. Partial or malformed configuration fails closed before any service is started.

The preflight does not contact Zalo, prove that the callback is reachable from the public Internet, inspect the reverse-proxy configuration, verify TLS certificates, or validate secret correctness with the Zalo Developer Portal. Those checks remain operator responsibilities before enabling real sign-in.

Before enabling real credentials, verify all of the following:

- Store the App ID and App Secret Key in the deployment secret manager or protected process environment; never commit them, place them in frontend `VITE_*` variables, or include them in logs.
- Register the exact public HTTPS Social API callback URL in Zalo Developers and use the identical value for `MYSTICOS_ZALO_REDIRECT_URI`.
- Ensure the only trusted proxy entries are literal IP addresses actually observed by the Node socket. Keep the Node listener bound to loopback and do not publish port 5179 directly.
- Preserve `Set-Cookie` headers and the `/__mysticos/zalo/` path through the HTTPS reverse proxy. Do not cache login, callback, session, or logout responses.
- Restrict the SQLite directory, database, WAL/SHM files, backups, and App Secret Key to the service operator. Test a restore procedure with the matching App Secret Key before relying on backups.
- Configure per-client edge rate limits, monitoring, alerting, and process supervision before public production exposure.

## Production reverse proxy

Vite's development/preview proxy is **not** the production deployment adapter. Run the built MysticOS frontend behind the existing HTTPS application reverse proxy, run the Zalo Node service as a separately supervised process, and forward the exact Zalo path prefix to loopback port 5179. Example Nginx location:

```nginx
location ^~ /__mysticos/zalo/ {
    proxy_pass http://127.0.0.1:5179;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header Origin $http_origin;
    proxy_set_header Cookie $http_cookie;
}
```

The service authorizes requests using the actual TCP socket peer address and the browser Origin header; it does not trust `X-Forwarded-For` or `X-Forwarded-Proto`. Keep the reverse proxy on the same host and connect to 127.0.0.1, or configure the exact observed peer IP. Preserve Set-Cookie headers and do not cache OAuth or session responses.

### Rate limiting

The Node handler includes bounded, in-process fallback ceilings of **60 login requests/minute** and **120 callback requests/minute** across the whole service. These are deliberately service-wide because every request normally arrives from the same trusted reverse-proxy address; they are not per-user quotas. Excess requests receive HTTP 429 with a `Retry-After` header. The counters reset when the 60-second fixed window expires and are reset when the process restarts.

For fair per-client limits, also configure the public reverse proxy to rate-limit using the real client address. Add the following zones in Nginx's `http` context:

```nginx
limit_req_zone $binary_remote_addr zone=mysticos_zalo_login:10m rate=10r/m;
limit_req_zone $binary_remote_addr zone=mysticos_zalo_callback:10m rate=20r/m;
```

Use exact-match locations inside the relevant `server` block so login and callback each receive their own limit. These locations must retain the same upstream and forwarding headers as the general Zalo location:

```nginx
location = /__mysticos/zalo/login {
    limit_req zone=mysticos_zalo_login burst=10 nodelay;
    proxy_pass http://127.0.0.1:5179;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header Origin $http_origin;
    proxy_set_header Cookie $http_cookie;
}

location = /__mysticos/zalo/callback {
    limit_req zone=mysticos_zalo_callback burst=20 nodelay;
    proxy_pass http://127.0.0.1:5179;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header Origin $http_origin;
    proxy_set_header Cookie $http_cookie;
}
```

Keep the existing `location ^~ /__mysticos/zalo/` for the session and logout routes. If Nginx itself is behind a CDN or another proxy, configure the Nginx Real IP module with **only the actual upstream proxy CIDRs** using `set_real_ip_from`, `real_ip_header`, and (where appropriate) `real_ip_recursive on` before relying on `$binary_remote_addr` for client-specific limits. Never trust arbitrary client-supplied `X-Forwarded-For` values or add broad/unverified proxy ranges.

Start the service under the deployment's process supervisor with the environment above, for example:

```powershell
npm run zalo:auth-server
```

The public reverse proxy must forward these routes without stripping the prefix:

- `GET /__mysticos/zalo/login`
- `GET /__mysticos/zalo/callback`
- `GET /__mysticos/zalo/session`
- `POST /__mysticos/zalo/founder-step-up` (same-origin Founder-secret confirmation and link)
- `POST /__mysticos/zalo/founder-login` (same-origin linked Founder session request)
- `POST /__mysticos/zalo/logout`

The Zalo service-to-Founder service calls use the internal Founder `/zalo-step-up` and `/zalo-login` routes. Those routes must remain blocked from public reverse-proxy ingress; only the browser-facing Zalo routes above and the explicitly configured Founder browser login/session/logout routes are public.

## Security and deployment limitations

- OAuth state and sessions persist in SQLite across service restarts. The default database is `data/zalo-auth/auth.sqlite`; set `MYSTICOS_ZALO_AUTH_DB_PATH` to place it on a persistent, access-controlled volume. For the default path, the service creates the parent directory with owner-only permissions where supported and restricts the database file to owner read/write. If you configure a custom path, secure its parent directory and volume permissions yourself. Pending PKCE verifiers are encrypted with AES-256-GCM using a key derived via HKDF from the Zalo App Secret Key; the database also contains profile data and session-token digests. Protect the database, WAL/SHM files, backups, App Secret Key, and containing volume as authentication secrets. Changing the App Secret Key invalidates any pending OAuth attempts created before rotation; users can retry login.
- The SQLite store tracks its schema with `PRAGMA user_version`, initializes/migrates the current unversioned schema transactionally, and refuses to open a database with a newer schema version. Keep a database backup before upgrading; downgrade to an older application after a schema upgrade is not supported unless its compatibility is separately verified.
- For backups, stop the auth service cleanly before copying the database, or use a SQLite-consistent online backup procedure. In WAL mode, copying only `auth.sqlite` while the service is active can omit committed data still present in `auth.sqlite-wal`. Back up the database and protect the matching Zalo App Secret Key together; pending PKCE verifier decryption depends on that key. No automated backup/restore workflow is included.
- SQLite supports multiple processes sharing the same database on one host when the file is on a local filesystem with working SQLite locking. Do not share this file over network filesystems or across hosts; multi-host deployments require a dedicated shared store with atomic state consumption and session revocation. OAuth state is consumed atomically once and expires after 10 minutes. Sessions are stored by SHA-256 digest of the opaque cookie token, expire after 12 hours, and are revoked from the shared store on logout. Existing in-memory sessions from older versions are not migrated and will require users to sign in again after upgrade.
- The Node handler has service-wide in-process login/callback ceilings, but per-client edge rate limiting, operational metrics, and alerting still require deployment configuration. Configure the reverse-proxy limits above before exposing a high-traffic production deployment.
- The service intentionally does not persist or refresh Zalo access/refresh tokens. Features that call other Zalo APIs need a separately reviewed encrypted token store and refresh-token rotation.
- HTTPS termination, public DNS, firewall policy, process supervision, and the production reverse-proxy route must be configured and verified by the operator. Repository changes alone do not make a public callback reachable.

A Zalo account that has completed Founder linking can now request a Founder session through the Zalo service. The Zalo server validates its own session and persisted mapping, then performs an authenticated one-time server-to-server exchange with Founder Auth. The Founder service revalidates the active Founder identity and current provisioned credential before issuing the HttpOnly Founder session cookie. The runtime grants only the existing `EVIDENCE_READ` capability after exact identity matching; it does not grant broader application capabilities or recovery authority. Production enablement and runtime verification remain separate.
