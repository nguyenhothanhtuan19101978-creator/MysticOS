# Zalo Account Linking — Security Design

**Status: LOCAL LINKING AND LINKED-SESSION HANDOFF IMPLEMENTED — PRODUCTION AUTHENTICATION NOT ENABLED.** A signed-in Zalo account can be linked to an existing active, verified Founder identity after fresh Founder-secret verification. The durable one-to-one mapping is stored server-side. A separate explicit action can use that mapping to obtain a Founder session through an authenticated, replay-protected server-to-server exchange. The linked runtime activates only the existing least-privilege `EVIDENCE_READ` capability; it does not grant broader Founder capabilities or recovery authority.

## 1. Security objective

Bind one verified Zalo Social API user ID to one already-existing MysticOS identity, without allowing a Zalo profile, browser-supplied identity ID, or possession of an unlinked Zalo account to create or claim a Founder identity.

The link is an identity-association record, not a new identity and not an authorization grant.

## 2. Production enablement preconditions (blocking)

Production enablement MUST remain disabled until all of these are available and verified in staging:

1. A production `FounderAuthenticationAuthority` is configured on the server and can issue a fresh, independently verified assertion for an existing MysticOS identity. The current `ProductionFounderAuthenticationSource` accepts an authority dependency, but repository search found no production gateway/authority wiring.
2. The authority can require fresh proof (including the currently supported Founder secret/device proof or a separately reviewed MFA mechanism), enforce rate limits, and return an identity ID that is resolved server-side.
3. The Zalo auth server can validate the opaque Zalo session cookie against its persistent store. A profile response from the React client is never accepted as proof.
4. The server can access the authoritative MysticOS identity registry and confirm that the target identity exists, has type `FOUNDER`, and is verified.
5. The link store, audit trail, backup/restore, revocation, and operational monitoring are deployed and tested.

The local `LocalFounderAuthenticationSource` / `FounderIdentityBootstrap` path is development compatibility only and MUST NOT be used as proof for a production account link.

## 3. Link protocol (required)

1. The user signs in to Zalo. The server validates the opaque HttpOnly session cookie and obtains the Zalo user ID from its own session store.
2. The user separately completes a fresh MysticOS Founder authentication challenge. The browser does not submit a target identity ID as authority.
3. The server validates the fresh assertion from the configured production authority, then resolves the identity from the authoritative identity registry. It requires an existing, verified `FOUNDER` identity.
4. The server creates a short-lived, single-use link intent (recommended lifetime: 5 minutes). Store only a cryptographic hash of a random 256-bit intent token, bind it to the Zalo session digest and verified identity ID, and consume it atomically.
5. On explicit user confirmation, the server revalidates both proofs and the intent, then inserts the mapping in one database transaction. The mapping table MUST enforce UNIQUE(zalo_user_id) and UNIQUE(mysticos_identity_id). Never accept either mapping endpoint from an untrusted client.
6. Record a security audit event containing event type, timestamp, outcome, and stable internal correlation ID. Do not log session cookies, OAuth codes, access tokens, secrets, raw intent tokens, or unnecessary profile data.

If any proof, registry lookup, intent, transaction, or audit write fails, do not create the mapping. Return a generic failure that does not reveal whether a Zalo ID or Founder ID is already linked.

## 4. Conflict and recovery rules

- A Zalo ID already linked to a different MysticOS identity: reject; no automatic reassignment.
- A MysticOS identity already linked to a different Zalo ID: reject; no automatic replacement.
- Same pair submitted again: report already linked without creating a second record or changing ownership.
- Expired, consumed, mismatched-session, or mismatched-identity intent: reject and consume/revoke the intent.
- Relinking after unlink: require fresh Zalo and Founder proofs and an explicit security review/confirmation; do not silently reclaim a prior association.
- Unlink: require fresh proof of both the linked Zalo account and the same MysticOS identity (or a separately approved recovery procedure), atomically revoke the mapping, revoke relevant Zalo sessions, and audit the action.
- Suspected compromise: provide an operator-controlled emergency revocation path with an auditable reason and session invalidation.

## 5. Login and authorization after linking

A Zalo login may be resolved to a MysticOS identity only by a server-side lookup of an active mapping after the Zalo session has been validated. The client must never supply the mapping or identity ID.

The resulting trusted authentication assertion must be created server-side and passed through the existing Founder activation boundary. The activation path must still require the active `SecurityContext.identity.id` to exactly match the asserted identity ID. A mismatch fails closed.

Linking itself MUST NOT grant capabilities. Capability assignment remains governed by the existing MysticOS authorization policy and least privilege. Do not infer role, trust level, governance authority, or capabilities from Zalo profile fields, display name, avatar, or Zalo user ID.

The current `ZaloAuthenticationProvider.authenticate()` is synchronous and deny-by-default, while Zalo session validation and link lookup are server-side operations. The browser runtime now uses a separate asynchronous `ZaloLinkedFounderSessionSource` implementing `FounderAuthenticationSource`; it performs a same-origin POST to the Founder session endpoint and never reads or submits the HttpOnly cookie or an identity ID. The existing `FounderAuthenticationRuntime` routes the server-validated assertion through `FounderAuthenticationGateway` and `FounderAuthenticationActivation`. The synchronous `ZaloAuthenticationProvider` and `AuthenticationService` remain unchanged and fail closed for arbitrary Zalo credentials.

## 6. Persistence and operational requirements

- Use a versioned SQLite migration with foreign keys where appropriate, uniqueness constraints, and transactional link-intent consumption and mapping changes.
- Store opaque token digests, never raw browser/session/intent tokens.
- Add expiry cleanup for pending intents and bounded request limits for begin, confirm, and unlink operations.
- Use CSRF/origin checks and same-origin browser binding for all state-changing endpoints.
- Add audit retention, alerting for repeated conflicts/failures, backup/restore tests, and documented operator revocation.
- Keep single-host/local-filesystem SQLite constraints unless a separately reviewed shared transactional store is introduced.
- Never store Zalo access/refresh tokens for this linking feature.

## 7. Required test matrix before enabling

- No Zalo session; expired/revoked Zalo session; malformed session cookie.
- No production Founder authority; failed, stale, or malformed Founder assertion.
- Unverified, missing, non-Founder, or mismatched MysticOS identity.
- Client attempts to supply/override Zalo ID or MysticOS identity ID.
- Expired, replayed, altered, cross-session, and cross-identity link intents.
- Duplicate Zalo mapping and duplicate MysticOS mapping; concurrent confirmation race.
- Database failure and audit-write failure leave no partial mapping.
- Successful explicit confirmation creates exactly one mapping and no capability change.
- Subsequent Zalo login resolves only the mapped identity and still requires SecurityContext identity match.
- Unlink, session revocation, relink policy, emergency revocation, and audit events.
- No test path or development bootstrap can accidentally enable production Founder authentication.

## 8. Current repository decision

The repository provides server-side Zalo profile sessions, a Founder step-up proof issuer/verifier, an authoritative local Founder identity registry, and a durable one-to-one mapping. The linking endpoint requires a live Zalo session and fresh Founder-secret verification; it derives the Zalo user ID from the server session and Founder identity ID from the signed, registry-validated proof. The mapping is transactional and rejects reassignment. A separate linked-login endpoint lets the Zalo server request a Founder session using a signed, one-time service request. Founder Auth independently rechecks the current provisioned credential and active verified identity before issuing the session. The UI now adapts the HttpOnly Founder session into the existing Founder runtime, which requires an exact current-context identity match and activates only `EVIDENCE_READ`. Ordinary Zalo login remains profile-only; no Zalo profile field grants capabilities.

## 9. Repository implementation audit (2026-11-18)

A follow-up source audit found that the repository now contains a separate Node-only Founder authentication service under `tools/founder-auth-server`. It is a useful proof component, but it does not by itself satisfy the account-linking preconditions above.

### What exists

- `FounderCredentialAuthenticator` verifies the provisioned Founder secret using the server-only asynchronous scrypt verifier and a rate limiter.
- `FounderAuthenticationSessionService` issues opaque 256-bit bearer tokens, stores only SHA-256 token digests in process memory, reloads the trusted credential record before issuance, revalidates the credential binding on each resolution, and applies idle/absolute expiry.
- `FounderAuthenticationHttpHandler` exposes exact-origin, trusted-proxy-gated login/session/logout routes with a Secure, HttpOnly, SameSite=Strict cookie. The session response contains the provisioned `founderId` and authentication timestamps.
- The service explicitly grants no `SecurityCapability` and no recovery authority. Its sessions and revocation state are process-local and are invalidated by process restart.
- The credential store validates a private, versioned credential record. Its `founderId` is a provisioned credential identifier; the audited code does not establish that it is resolved against an authoritative MysticOS identity registry or prove that the corresponding identity is currently verified and of type `FOUNDER`.

### Why this is not yet sufficient for Zalo linking

- The Zalo auth server and Founder auth server are separate processes. No reviewed server-to-server assertion contract or trusted adapter currently connects them.
- The Founder HTTP API has login, session resolution, and logout, but no explicit fresh step-up/re-authentication assertion intended for a link transaction.
- The Founder session service now requires the SQLite identity registry to confirm the credential ID is the exact active, verified `FOUNDER` both before session issuance and on every session resolution. A revoked identity or unavailable/tampered registry fails closed and clears process-local sessions.
- A currently valid Founder session is not necessarily fresh proof. The link protocol must require a recent, purpose-bound authentication event, not merely accept an old session cookie.
- The Founder session's process-local storage and restart invalidation are acceptable for the existing bounded service but do not yet provide the durable, auditable, revocable proof lifecycle required by account linking.
- No authoritative identity registry adapter was found in the inspected production path. A credential-file `founderId` must not be treated as proof that an active verified Founder identity exists.
- The browser must never forward a Founder bearer token, Zalo session token, raw credential, or caller-selected identity ID to a general-purpose provider. Proof exchange must stay server-side and be bound to the current Zalo session, purpose, and short-lived link intent.

### Next implementation gate

Before creating a Zalo mapping table or link endpoints:

1. Define a narrow server-to-server Founder step-up assertion contract with purpose `ZALO_ACCOUNT_LINK`, issued only after fresh secret/MFA verification by the Founder auth authority.
2. Bind the assertion to a short expiry, a unique nonce, the intended Zalo session digest, and the verified Founder identity; consume it once on the server.
3. Add an authoritative identity resolver that confirms the asserted ID exists, is active, is verified, and has type `FOUNDER`. If the authoritative registry is unavailable, linking fails closed.
4. Make proof issuance and consumption auditable without logging secrets, cookies, raw bearer tokens, or raw intent tokens.
5. Review durable revocation and restart behavior for both services before allowing a link to survive process restart.
6. Add integration tests for stale proof, wrong purpose, wrong Zalo session, replay, identity mismatch, unavailable registry, service restart, and concurrent consumption.

Until these gates pass, keep the current Zalo profile-only behavior and the deny-by-default `ZaloAuthenticationProvider`. Do not add a mapping table or activate Founder capabilities from Zalo.

## 10. Step-up proof verifier implementation (2026-11-18)

Added the Node-only Zalo-side verifier contract:

- `tools/zalo-auth-server/FounderStepUpProofAdapter.ts`
- `tools/zalo-auth-server/FounderStepUpProofAdapter.test.ts`

The verifier accepts a compact server-to-server HMAC-SHA256 assertion and fails closed unless all of the following hold:

- The signature is valid under a dedicated key of at least 256 bits.
- The payload has the exact supported schema and purpose `ZALO_ACCOUNT_LINK`.
- The assertion is bound to the SHA-256 digest of the currently validated Zalo session.
- The proof is within its five-minute maximum lifetime and allowed clock skew.
- The nonce store atomically accepts the nonce exactly once.
- The authoritative identity resolver returns the exact same active, verified `FOUNDER` identity.

The nonce is consumed before identity resolution. This intentionally prevents retrying a signed proof after a transient identity-registry failure. Malformed proofs, replay, storage errors, resolver errors, invalid clocks, and identity mismatches all return a generic failure.

### Explicit non-goals / remaining blockers

This historical section describes the verifier-only stage before the later 2026-11-20 implementation commits. The subsequent sections document the issuer, durable nonce store, authenticated server-to-server transport, mapping, and linked-session handoff. Production key provisioning/rotation, external audit retention, and Founder capability activation remain outside that local implementation.

The HMAC key must be a dedicated high-entropy secret shared only by the two trusted server processes and provisioned out-of-band. It must not reuse the Zalo App Secret, Founder login secret, browser configuration, or any client-visible value. Until the issuer, durable atomic nonce store, authenticated transport, and authoritative identity resolver are implemented and reviewed, this verifier is not wired into either running service and Zalo remains profile-only.

Run the focused checks on Machine 2:

```powershell
npm run test:zalo-auth
npm run build
```

Do not start either authentication service or provision real credentials as part of this verification.

## 11. Durable step-up nonce ledger (2026-11-18)

Added a SQLite-backed implementation of the verifier's `FounderStepUpNonceStore` contract to `SqliteZaloAuthenticationStore`.

- Database schema version 2 adds `zalo_founder_step_up_nonces`, keyed by the 256-bit hexadecimal nonce, with expiry and consumption timestamps.
- `consumeOnce()` validates nonce/time inputs, rejects already-expired assertions, and uses `BEGIN IMMEDIATE` plus `INSERT OR IGNORE` under a primary-key constraint. Competing Zalo auth processes sharing the same supported local SQLite database cannot both consume the same live nonce successfully.
- Consumed nonce rows survive process restart. Expired rows are removed by the existing bounded store-prune operation and before a new consume transaction. An expired assertion is rejected by the verifier before nonce consumption, so pruning does not make an expired proof valid again.
- Existing unversioned databases migrate through schema v1 to v2 in the initialization transaction; schema v1 databases migrate to v2; databases with a future schema version are still refused.
- The store remains subject to the existing single-host/local-filesystem SQLite constraint. It is not a multi-host or network-filesystem coordination mechanism.

Tests now cover competing store instances, persistence across restart, malformed and expired nonce rejection, expiry pruning, legacy migration, and preservation of the existing schema-version protections.

### Integration status

The SQLite store structurally implements the verifier's nonce-store interface, but the verifier is still not constructed by the running Zalo service. No proof issuer, authenticated server-to-server transport, production signing-key management, authoritative identity resolver, audit persistence, or Founder step-up endpoint has been added. Do not configure a signing key or enable account linking based on this storage change alone. Zalo remains profile-only and the Founder provider remains deny-by-default.

Run on Machine 2:

```powershell
npm run test:zalo-auth
npm run mysticos:bootstrap:check
npm run build
```

## 12. Founder-side step-up proof issuer (2026-11-18)

Added a server-only issuer and a shared proof contract:

- `tools/auth-contracts/FounderStepUpProof.ts` defines the exact payload, fixed purpose, issuer, audience, five-minute lifetime, and clock-skew policy.
- `tools/founder-auth-server/FounderStepUpProofIssuer.ts` issues a proof only after `FounderCredentialAuthenticator.authenticateWithCredential()` succeeds for a fresh secret submission.
- The issuer uses the authenticated credential's Founder ID only as a lookup key, then requires the injected identity resolver to return the exact same active, verified `FOUNDER` identity.
- It reloads the trusted credential record before and after the asynchronous identity lookup and rejects a changed or unavailable credential record.
- The payload binds the fixed issuer `mysticos-founder-auth`, audience `mysticos-zalo-auth`, purpose `ZALO_ACCOUNT_LINK`, verified identity ID, Zalo session SHA-256 digest, issue/expiry times, and a cryptographically random 256-bit nonce.
- The returned compact proof uses HMAC-SHA256 with a dedicated key of at least 256 bits. The issuer does not accept a caller-selected identity ID or purpose.

The Zalo verifier now validates issuer and audience as well as purpose, time bounds, session digest, signature, nonce, and the authoritative identity record. A shared contract prevents the issuer and verifier payload definitions from drifting. The end-to-end unit test sends an issuer-created proof through the verifier and checks that replay is rejected.

### Important boundary — not yet a connected service flow

The issuer is a server-only primitive; no Founder HTTP endpoint exposes it, no Zalo server-to-server client calls it, and neither running service constructs it. The Zalo server must validate its own session cookie and derive the digest server-side before any trusted orchestration can invoke the issuer. The browser must never receive the raw proof or the HMAC key.

No production identity resolver has been supplied or configured in this repository audit. The injected resolver is deliberately mandatory: a missing, unavailable, inactive, unverified, or non-Founder identity causes issuance to fail closed. The signing key is not provisioned, rotated, or shared by deployment configuration yet. Therefore this code is not production-ready and does not enable account linking or Founder capabilities.

Added the focused test command:

```powershell
npm run test:founder-auth
npm run test:zalo-auth
npm run build
```

Do not start services or provision real credentials for these checks.

## 13. Authoritative identity resolver audit (2026-11-18)

A follow-up search of the current identity implementation confirms that no production identity registry suitable for the step-up resolver is available in the inspected repository path:

- `src/core/security/identity/IdentityTypes.ts` defines the in-memory `IdentityContext` shape, but does not provide persistence or a registry API.
- `src/core/security/IdentityService.ts` is a client-side singleton initialized with a default `FOUNDER-001` record. Its `updateIdentity()` mutates that in-memory object; it is not a server-authoritative registry and provides no durable active/verified record lookup.
- `FounderIdentityBootstrap.bootstrap()` reads that singleton and unconditionally emits `type: "FOUNDER"` and `verified: true`. This bootstrap result is not independent proof that a credential identifier represents an active, verified production Founder.
- Repository search found the singleton read in the Founder identity UI and bootstrap, but no production registry implementation or durable server-side resolver to safely inject into `FounderStepUpProofIssuer`.

**Decision:** do not implement an adapter that wraps `IdentityService` or `FounderIdentityBootstrap`. Doing so would convert a client-side bootstrap default into a purported authoritative security decision. The issuer continues to require an injected resolver and fails closed when it cannot prove the identity.

### Required next prerequisite

Create a server-owned authoritative Identity Registry contract and implementation, with durable lookup by immutable identity ID and explicit status/type/verification provenance. The resolver must distinguish missing, inactive, suspended/revoked, unverified, and non-Founder identities. Its write/provisioning path must not be reachable through browser-supplied identity data. Add migration, access-control, audit, backup/restore, and lifecycle tests before wiring it to the step-up issuer.

Until that registry exists, the issuer's unit tests use controlled test resolvers only; they do not demonstrate production identity verification. No endpoint, proof exchange, account mapping, or capability activation is enabled.

## 14. Server-side Founder identity registry foundation (2026-11-18)

Added a durable operator-managed registry under `tools/founder-auth-server`:

- `SqliteFounderIdentityRegistry.ts` creates a versioned SQLite registry and implements the shared `FounderStepUpIdentityResolver` contract.
- Identity IDs are immutable and unique. Provisioning is create-only. A revoked ID remains reserved and cannot be silently re-provisioned.
- The resolver returns an identity only when the persisted record is exactly type `FOUNDER`, status `ACTIVE`, and marked verified. Missing, revoked, malformed, closed-database, or audit-integrity-failed lookups return no identity.
- The persisted verification provenance is explicitly `LOCAL_OPERATOR_ATTESTATION`. It means a local operator attested that the Founder identity was approved for this deployment; it is not a third-party identity-provider check, civil-identity verification, or independent MFA.
- Provisioning and revocation each update the registry and append an audit event in one `BEGIN IMMEDIATE` transaction. SQLite triggers require an audit event before identity insertion/revocation, block identity deletion/reactivation, and block audit update/deletion. The audit sequence is SHA-256 hash chained; authentication resolver lookups, audit reads, and writes verify the chain and fail closed on detected tampering.
- The database requires an absolute persistent path and a private, non-symlink directory. POSIX directory/file modes are checked and set to `0700` / `0600`; Windows relies on operator-managed ACLs. The registry is single-host/local-filesystem SQLite, not a multi-host store.
- `FounderIdentityRegistryOperator.ts` supplies local TTY input and derives the audit actor from the current operating-system account.
- `npm run founder:identity:provision` requires an explicit identity ID, OS account, approval reference/reason, and exact typed confirmation.
- `npm run founder:identity:revoke` requires an identity ID, OS account, incident reference/reason, and exact typed confirmation. Revocation is one-way through this API.

### Operator trust boundary

Only a trusted local OS account with access to the private registry directory should run the provisioning/revocation commands. The actor field records the operating-system username; it is not a cryptographic operator credential. Protect the host account, directory ACLs, SQLite file, backups, and administrative access. A compromised host administrator can alter the database and can also rewrite an unkeyed hash chain; the hash chain is tamper-evident for ordinary application-level changes, not a substitute for external immutable audit storage.

Configure the operator-only database location explicitly before using either command, for example:

```powershell
$env:MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH = Join-Path $PWD "data\founder-identity-registry\identity-registry.sqlite"
```

Do not use this example to provision an identity until the Founder credential ID and the operator's approval evidence have been independently reconciled.

The registry deliberately does not wrap frontend `IdentityService` or `FounderIdentityBootstrap`. It also does not auto-create `FOUNDER-001`, infer identity from the credential file, expose a remote provisioning endpoint, or grant capabilities.

### Integration status at this historical commit

At the 2026-11-18 registry-foundation stage, the registry class structurally implemented the resolver contract but neither Founder Auth nor Zalo Auth constructed or wired it at startup. The later 2026-11-20 and 2026-11-21 sections below document the subsequent service, link, handoff, and runtime integrations. Production provisioning, key management, external audit retention, and deployment remain separate gates.

The registry tests cover create-only provisioning, exact confirmation, duplicate IDs, permanent revocation, resolver behavior, restart persistence, schema-version refusal, private-directory enforcement, database-level one-way/append-only triggers, audit-chain tampering, and an integration path proving that the step-up issuer stops issuing after the registry revokes the Founder identity. On Machine 2 run:

```powershell
npm run test:founder-auth
npm run test:zalo-auth
npm run build
```

Do not provision an identity or start either service as part of this test run.

## 11. Founder session identity-registry integration (2026-11-18)

The Founder HTTP service now constructs `SqliteFounderIdentityRegistry` from the required absolute-path environment variable `MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH` and injects it into `FounderAuthenticationSessionService`.

- Service startup refuses to proceed if the registry path is absent or not absolute. The registry constructor also enforces its private local-directory/database requirements; it does not create or provision a Founder identity.
- Login succeeds only when the authenticated credential's `founderId` resolves to the exact same active, verified `FOUNDER` record. The credential is reloaded after the asynchronous registry check to reject a concurrent credential replacement.
- Every session resolution revalidates both the credential binding and the authoritative registry identity. Revocation, audit-chain tampering, registry I/O failure, or a missing/non-Founder/unverified identity returns unauthenticated and clears process-local Founder sessions.
- The registry is closed during graceful service shutdown. Session tokens remain process-local and restart-invalidated; this change does not add durable sessions or multi-worker coordination.
- The existing login/session/logout HTTP contract is unchanged. This integration grants no capabilities, performs no recovery authorization, does not connect the browser runtime's `ProductionFounderAuthenticationSource`, and does not activate Zalo account linking.

Operational prerequisite: create/provision the registry through the local operator CLI before expecting Founder login to succeed. Configure the same absolute registry path for both the operator CLI and Founder auth service. Never copy the registry database to an untrusted host or expose its path/content to browser code.

Focused verification on Machine 2:

```powershell
npm run test:founder-auth
npm run test:zalo-auth
npm run build
```

No service startup, identity provisioning, credential provisioning, or deployment is part of this implementation step.


## 15. Authenticated Founder step-up HTTP exchange (2026-11-18)

The server-to-server proof exchange is now wired at the HTTP boundary. This is a fresh-authentication primitive only; it does not create a Zalo↔MysticOS mapping, link intent, or authorization grant.

### Request flow

1. The browser sends a same-origin `POST /__mysticos/zalo/founder-step-up` with only the freshly re-entered Founder secret. It does not send a Founder ID, Zalo ID, session digest, proof, or signing key.
2. Zalo Auth requires the exact allowed `Origin`, rejects cross-site Fetch Metadata, enforces a 2 KiB JSON body limit, and requires exactly one valid `__Host-MysticOS-Zalo-Session` cookie.
3. Zalo Auth validates that cookie against its own persistent session store and derives the SHA-256 session-token digest on the server. The step-up attempt budget is bounded per Zalo session.
4. Zalo Auth sends the secret and derived digest to the configured Founder issuer endpoint over HTTPS or loopback HTTP only. The request is authenticated with a dedicated HMAC-SHA256 service key over method, exact path, timestamp, random nonce, and body digest. The service key is distinct from the proof-signing key.
5. Founder Auth accepts the exact server route only from a configured trusted proxy peer and only with a valid service signature within the 60-second timestamp window. It rejects malformed requests and duplicate in-process request nonces. The Founder issuer then performs fresh scrypt secret verification, reloads the credential around identity resolution, and requires the exact active, verified `FOUNDER` registry record.
6. Founder Auth returns the short-lived purpose-bound proof only to the Zalo server. Zalo verifies the proof signature, fixed issuer/audience/purpose, expiry, exact current Zalo-session digest, durable SQLite nonce consumption, and current active verified Founder registry identity.
7. The browser receives only `{ "stepUpVerified": true }`; the Founder ID and raw proof are not returned to it. Any failure is closed and returns a generic error.

### Required server configuration

Both services must be configured with the same values, provisioned out-of-band through a trusted secret manager:

- `MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY`: canonical base64url key material decoding to at least 32 bytes. Used only for the proof HMAC.
- `MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY`: a different canonical base64url key decoding to at least 32 bytes. Used only to authenticate Zalo→Founder service requests.
- `MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH`: the same absolute private local SQLite registry path for both services.
- `MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH`: absolute path to the private SQLite session database. All Founder Auth processes on one host must use the exact same file; do not place it on a network filesystem or share it across machines.
- `MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL` (Zalo service): the exact Founder step-up endpoint URL. HTTPS is accepted; plain HTTP is accepted only for `http://127.0.0.1/...`. For the direct loopback configuration, Founder Auth's trusted proxy allowlist must include `127.0.0.1`.

Founder Auth also requires `MYSTICOS_FOUNDER_AUTH_TRUSTED_PROXY_ADDRESSES` to include `127.0.0.1` for the local Zalo service caller. The identity registry must already exist and contain the exact active verified Founder matching the provisioned credential ID. No key is generated, stored, or provisioned by this code change.

Step-up is opt-in so existing profile-only Zalo sign-in is not broken by missing step-up secrets. If the Founder step-up signing key, service key, or issuer URL is configured for Zalo, all three plus the shared absolute registry path are required and startup fails closed when any is missing. Founder Auth exposes the internal issuance route only when both of its step-up keys are configured. Setting the registry path alone does not enable the Zalo step-up route.


### Security boundaries and remaining work

- The Founder service request signature has a 60-second freshness window and a bounded process-local replay cache. The actual proof nonce is separately consumed atomically and durably in Zalo SQLite, so a proof cannot be reused after a Zalo process restart.
- The Zalo server opens the same local Founder identity registry read-only through its resolver interface. Both services must run on the same trusted host and local filesystem; this is not a multi-host registry architecture.
- Step-up attempts are rate-limited per Zalo session and by the Founder credential authenticator. These limits are process-local and are not a substitute for a distributed abuse-control service.
- Proof issuance/consumption is not yet written to a dedicated durable security-event audit ledger. Do not treat the registry's provisioning/revocation audit chain as an audit of step-up events.
- This endpoint verifies fresh proof only. There is still no link-intent table, mapping table, explicit link-confirmation transaction, unlink/recovery workflow, or capability activation. The Zalo provider remains deny-by-default and Zalo login remains profile-only.
- The focused HTTP tests exercise the Founder signed endpoint, replay rejection, the Zalo session/origin boundary, and the verifier contract. They are not a deployment test or a substitute for a two-process integration test with real secret-manager configuration.

Run on Machine 2:

```powershell
npm run test:founder-auth
npm run test:zalo-auth
npm run build
```

Do not start either authentication service, provision a real Founder identity/credential, or enable account linking as part of this verification.


## 16. Two-process HTTP integration test

`tools/zalo-auth-server/FounderZaloStepUp.integration.test.ts` runs both real HTTP handlers on ephemeral IPv4 loopback ports in the same test process. It uses temporary SQLite files, a test-only Founder credential verifier, a locally attested test Founder identity, and random in-memory service/proof keys. No real credentials, persistent application data, or production service configuration are used.

The integration test covers:

- A real Zalo step-up request forwarding a signed service request to the Founder HTTP endpoint.
- Founder service signature verification, fresh secret verification, registry resolution, proof issuance, Zalo proof verification, and durable nonce consumption.
- Rejection of a repeated signed Founder service request.
- Rejection of a proof replay after its first successful consumption.
- Rejection after Founder identity revocation.
- Rejection of an incorrect Founder secret.

Run it with the Zalo authentication suite:

```powershell
npm run test:zalo-auth
```

This is an in-process two-server HTTP integration test, not a test of separately launched operating-system processes, production reverse-proxy TLS termination, secret-manager delivery, or deployment configuration. Those remain deployment-environment verification tasks and must be performed separately before enabling the optional step-up configuration.


## 17. Durable Founder service-request replay protection

The Founder step-up HTTP endpoint no longer keeps consumed service-request nonces in process memory. When step-up is configured, startup also requires `MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH`, an absolute path to a persistent SQLite database in a private, pre-existing directory. The database uses WAL, FULL synchronous mode, a bounded active nonce set, transactional one-time consumption, expiry pruning, and a schema-version guard. The file and SQLite sidecars are restricted to owner-only permissions on POSIX systems.

`SqliteFounderStepUpServiceNonceStore` is closed during graceful Founder service shutdown. A database error fails the service request closed with HTTP 503; duplicate, expired, malformed, or capacity-exceeding nonces are rejected. The store is local-host persistence, not a distributed multi-host replay service.

The integration test now restarts the Founder HTTP handler against the same nonce database and replays the previously accepted signed request. The replay must still be rejected after the restart. The focused store tests also cover persistence, expiry, malformed inputs, and future schema versions.

This protects the signed service-request nonce across a process restart. It does not make the separate Founder rate limiter durable, provide an external audit ledger, or make the service safe for multiple hosts sharing a network filesystem.

## 18. Separate-process Founder ↔ Zalo integration test

Added `tools/zalo-auth-server/FounderZaloStepUp.process.integration.test.ts` and its test-only worker `FounderZaloStepUp.process-worker.ts`. The test starts Founder Auth and Zalo Auth as two independent Node.js operating-system processes using ephemeral loopback ports. It does not invoke either production `start.ts`, alter production environment configuration, or provision real credentials or keys.

The parent test creates a temporary private directory and provisions only a synthetic test Founder identity. Each child process independently opens the same local SQLite identity registry. Founder Auth independently opens the durable service-request nonce database; Zalo Auth independently opens its own authentication store. Test-only random keys and a synthetic Founder secret are passed to the child processes for this isolated run.

The test verifies:

- The Zalo HTTP process accepts a same-origin session-authenticated step-up request and obtains a proof through the separate Founder HTTP process.
- A separately signed service request is accepted by Founder Auth and its nonce is persisted.
- The Founder operating-system process is stopped and started again against the same SQLite nonce database.
- Replaying the exact previously accepted signed request against the new Founder process is rejected with HTTP 401.
- The Zalo process remains alive during the Founder restart and replay check.

Run on Machine 2:

```powershell
npm run test:zalo-auth
```

This is a local two-process integration test using test-only credentials, keys, and temporary SQLite data. It does not validate production reverse-proxy TLS, secret-manager delivery, Windows service supervision, multi-host coordination, external audit retention, or production deployment. It does not enable Zalo account linking or grant capabilities.



## 14. Local Founder ↔ Zalo account linking implementation (2026-11-20)

Implemented directly on `main`:

- SQLite schema version 3 adds `zalo_founder_identity_links` with a primary key on Zalo user ID and a unique Founder identity ID.
- The link operation is transactional, idempotent for the same pair, and rejects either side being reassigned to a different identity.
- The Zalo HTTP step-up route now completes the link after verifying the live Zalo session and a fresh Founder-secret proof. It never accepts either identity ID from the browser.
- The Zalo login control provides a Founder-secret confirmation field and reports whether the link succeeded.
- Tests cover durable mapping, one-to-one conflicts, restart persistence, migration version, and the HTTP link response.

Boundary at this historical commit: account linking only. The subsequent 2026-11-20 session-handoff section extends this with an explicit linked Founder login. Runtime tests and local deployment configuration have not yet been executed/verified. Configure the existing Founder and Zalo service environment with the required persistent registry paths and distinct step-up signing/service keys before exercising the flow. Never paste credentials or keys into chat or commit them.


## 15. Persistent link status in Zalo session (2026-11-20)

The authenticated Zalo session response now includes a server-derived `founderLinked` boolean. It is computed from the durable one-to-one mapping, never from browser-supplied identity data. The login control displays “Zalo đã liên kết Founder” when the mapping exists and hides the Founder-secret form; after a successful first link it updates the visible state immediately. Handler tests assert both the unlinked and linked session states.

This is an identity-link indicator only. The separate explicit `/__mysticos/zalo/founder-login` action now requests a Founder session through the authenticated internal exchange; the indicator itself does not mint a session or grant application capabilities.

## Zalo-linked Founder session handoff (2026-11-20)

The linked-account flow now includes a server-to-server Founder session handoff. After a browser request reaches the Zalo service, that service validates the live Zalo session and reads the durable one-to-one mapping itself. It then signs a short-lived service request containing the Zalo user ID and linked Founder identity ID. The Founder service verifies the service HMAC, timestamp, and one-time nonce before asking its session service to issue a fresh opaque Founder session.

The Founder session service independently checks that the provisioned Founder credential still belongs to the requested identity, rechecks the credential snapshot after identity resolution, and requires the authoritative registry to report an active, verified FOUNDER. The session token is returned only to the Zalo server and is delivered to the browser as the Secure, HttpOnly, host-only Founder cookie. Browser-supplied identity IDs are not accepted.

This creates a login session only. The subsequent browser runtime bridge activates the existing `EVIDENCE_READ` capability after an exact verified-identity match; no broader `SecurityCapability`, recovery authority, or production access is granted. Founder sessions remain process-local and are subject to the existing idle and absolute lifetime limits. Runtime tests and deployment configuration still need verification before enabling the flow in a production environment.



## 16. MysticOS runtime activation from the linked Founder session (2026-11-21)

The Zalo login control now completes the final local browser-to-runtime bridge:

- After the user explicitly selects **Đăng nhập Founder**, the browser calls the Zalo linked-login endpoint. The Zalo server validates its live session and durable mapping, then obtains the Founder session through the authenticated one-time internal exchange.
- The Founder session token remains in a Secure, HttpOnly, host-only cookie. Browser code never reads the bearer token and does not submit a Founder ID.
- `ZaloLinkedFounderSessionSource` sends a same-origin, no-store POST to `/__mysticos/founder-auth/session`. Founder Auth resolves the cookie and revalidates the credential binding and active, verified Founder registry record on every request.
- The source converts only a valid server response into a `provider: "ZALO"` Founder assertion. Missing sessions, malformed IDs/timestamps, network errors, and non-success responses fail closed.
- `FounderAuthenticationRuntime` sends the assertion through the existing `FounderAuthenticationGateway` and `FounderAuthenticationActivation`. Activation requires the local security identity to be a verified `FOUNDER` and its immutable ID to exactly match the server-validated Founder ID. A mismatch does not create an active session.
- Successful activation publishes the in-memory `SecurityContext` and grants only the existing `EVIDENCE_READ` capability. It does not grant recovery, administration, governance, or broader Founder capabilities.
- If runtime activation fails after the server issued a Founder cookie, the UI attempts to revoke that Founder session rather than leave an unusable session behind.
- While active, the UI revalidates the same server session every 30 seconds and when the browser tab regains focus. A missing, expired, revoked, replaced, or identity-mismatched server session revokes the local `SessionManager` session and clears the `SecurityContext`; stale in-flight checks cannot revoke a newer context.

The synchronous `AuthenticationService` / `ZaloAuthenticationProvider` path remains deny-by-default and unchanged. This implementation uses the repository's asynchronous Founder authentication runtime because the server session check is asynchronous; it does not treat a browser Zalo profile as an authentication assertion.

Focused tests were added for the session source, malformed/unauthenticated server responses, verified-Founder activation, mismatched Zalo Founder identity, and local session revocation on logout. The development bootstrap now starts Founder Auth before Zalo Auth only when the complete Founder environment is present and the read-only `founder:auth:check` preflight succeeds; Vite dev and preview proxy the Founder route prefix only while that service is started. The bootstrap does not provision credentials, identities, or keys. Tests have not yet been executed in this environment. This is local source implementation only: no service was started, no production secrets were configured, and no production deployment was enabled.

## Durable Founder session store implementation (2026-11-21)

The earlier process-local session notes above describe the pre-durable implementation and are superseded for the current Founder Auth service entry point:

- `tools/founder-auth-server/SqliteFounderAuthenticationSessionStore.ts` persists only SHA-256 token digests and non-secret session metadata in a private, versioned SQLite database.
- `MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH` is mandatory for Founder Auth startup and preflight. Its parent directory must already exist and be private. The service initializes the database schema on first startup.
- SQLite `BEGIN IMMEDIATE` transactions enforce the active-session cap across processes sharing the same database. Session lookup, activity updates, logout revocation, and invalidation are shared across those processes.
- Idle and absolute lifetime limits are enforced; expired rows are pruned transactionally. The session cookie remains an opaque random bearer token and is never stored in plaintext.
- This is a **same-host, local-filesystem** coordination mechanism. Do not use a network filesystem or separate per-machine copies. Multi-machine deployment still requires a separately reviewed shared transactional session service.
- Tests cover independent store instances, cross-instance revocation, atomic session-cap enforcement, and expiry cleanup.

This change does not provision Founder credentials or identities, create Zalo links, grant new capabilities, configure secrets, or enable production traffic. The environment must be configured and the local tests/preflight rerun before the service is started.


## 19. Read-only Founder registry resolver (2026-12-15)

Zalo now uses `SqliteFounderIdentityReadOnlyResolver` rather than the writable `SqliteFounderIdentityRegistry` when optional Founder step-up integration is enabled.

- The resolver opens only an existing absolute database path with Node SQLite `readOnly: true` and `PRAGMA query_only = ON`. It does not create a database, initialize/migrate schema, change journal mode, or expose provision/revoke methods.
- Startup requires schema version 1 and the registry's two tables, audit index, and immutable/one-way-revocation triggers to be present. Unsupported, uninitialized, or incomplete schemas fail startup.
- Each identity resolution verifies the complete hash-chained audit history before reading the requested identity. Invalid IDs, revoked/inactive/unverified/non-Founder identities, tampered audit rows, and SQLite errors fail closed.
- Founder Auth and the operator CLI retain the writable registry implementation. The separate-process test worker now creates a writable registry only in Founder mode and a read-only resolver only in Zalo mode.
- Focused resolver tests cover existing initialized DB requirements, direct SQLite write denial, live revocation visibility while the resolver remains open, audit tampering, and schema-version refusal.

**WAL deployment constraint remains:** SQLite read-only WAL access requires readable WAL/SHM sidecars to be present, or a directory where they can be created. Production Zalo must not receive directory write permission merely to create sidecars. Founder/Zalo startup ordering, sidecar availability across clean/unclean shutdown, actual Windows VFS behavior, and separate service-identity ACLs remain unverified. Shared-registry production deployment stays BLOCKED until those conditions are tested under the actual Windows service identities. No schema/data migration or service operation is part of this change.
