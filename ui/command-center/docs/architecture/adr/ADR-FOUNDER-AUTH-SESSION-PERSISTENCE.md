# ADR: Founder Authentication Session Persistence

- Status: Proposed for implementation
- Workstream: D.5.14 – Authentication Session Persistence & Multi-Process Consistency
- Base: `908e8bd1c19a3eed7d419d2df8afc1dea019e7cd`
- Implementation branch: `feat/d5-14-founder-auth-session-persistence`

## Context

The Founder authentication HTTP service constructs one `FounderAuthenticationSessionService` per server process. The service stores SHA-256 token digests and session metadata in a process-local `Map`. Its source comment explicitly states that sessions are invalidated by process restart. Logout deletes only from the current process. A second server process therefore cannot observe that logout, and a restarted process cannot restore a still-valid session.

The separate UI `SessionManager` and `SecurityContextManager` also hold process-local state. They are not interchangeable with the HTTP server's cookie-backed Founder session boundary. The UI manager must not be silently promoted to an authentication authority.

## Verified existing patterns

- `SqliteRealityProofNonceStore` uses Node `node:sqlite`, WAL, a busy timeout, a persistent file path, and a conditional update for one-time consumption. Its own documentation limits this design to a single host and recommends a shared database for multi-host deployments.
- `FileFounderCredentialStore` is a separate create-once credential store with private file/directory checks, exclusive provisioning lock, temporary file, fsync, and atomic link. It stores the credential record, not login sessions.
- `FounderAuthenticationRateLimiter` is also process-local and explicitly documented as such. This ADR does not silently claim to make rate limiting distributed.

## Decision proposal

1. Introduce a server-only session-store contract and a SQLite-backed implementation using a persistent absolute database path supplied by explicit configuration. Do not default to `:memory:` or silently fall back to process-local storage.
2. Persist only a digest of the opaque 256-bit cookie token. Persist session identity metadata, credential binding, authenticated time, last-active time, and expiry-relevant timestamps; never persist the raw cookie token or Founder password/verifier in the session table.
3. Make issuance capacity enforcement transactional across processes. Expiration pruning, capacity check, and insertion must be one serialized write transaction.
4. Make resolution revalidate the credential binding, then perform a conditional update that succeeds only if the session still exists and has not been revoked/expired. A concurrent logout must win; resolution must not resurrect a revoked session.
5. Make logout a durable shared-store mutation. Credential replacement/removal must invalidate all sessions in the shared store, failing closed if the credential source cannot be read.
6. Preserve the current idle and absolute lifetime limits and the no-capabilities identity-only contract.
7. Keep the SQLite guarantee explicitly single-host. Multi-host deployment requires a shared transactional database and is out of scope for a local SQLite file.
8. Keep the browser/UI `SessionManager` and `SecurityContextManager` classified as process-local UI/runtime state unless a separate call-site audit proves they are an authentication enforcement boundary. Do not wire them to the server database by assumption.

## Security and durability constraints

- Require an explicit persistent database file path; reject empty paths and `:memory:`.
- Configure bounded lock waiting and fail closed on database errors.
- Select and document a synchronous durability level deliberately. WAL with `synchronous=FULL` is the conservative choice when committed session mutations must survive power loss; WAL with `NORMAL` can lose recent commits after an OS crash or power loss.
- Keep database files on a local persistent filesystem supported by SQLite; do not claim network-filesystem or multi-host guarantees.
- Close the database during graceful shutdown and test process restart/reopen behavior.
- Avoid logging tokens, token digests, secrets, or credential verifier material.

## Required implementation tests

- Persisted session survives closing and reopening the store.
- Two independent store instances against the same file observe the same session and revocation.
- Two concurrent issuers cannot exceed the configured capacity.
- Concurrent logout and resolve cannot resurrect a revoked session.
- Expired and clock-rollback sessions fail closed.
- Credential replacement, removal, and credential-store read failure invalidate all sessions.
- Malformed tokens and database failures fail closed.
- Process-level integration test proves a session issued by process A is resolved by process B and logout in A is rejected by B.
- Existing cookie, origin, proxy, rate-limit, idle-expiry, absolute-expiry, and authorization-separation tests remain passing.

## Rollout and compatibility

- The auth server must refuse to start when the session database path is missing or invalid; do not run a mixed in-memory/persistent fleet.
- Existing process-local sessions are intentionally not migrated. Users must authenticate again after deployment.
- Back up the credential store and session database before rollout. Restrict database directory/file permissions and document backup/restore handling.
- Keep deployment single-host until a shared multi-host database adapter is designed and tested.

## Acceptance gate

No production rollout or merge until the process-level multi-process tests, restart tests, security regression suite, TypeScript build, and relevant CI checks pass. The SQLite adapter must not be described as multi-host coordination.
