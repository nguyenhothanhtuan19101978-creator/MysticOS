# Personal Project — Governance Gate Disposition

**Decision date:** 2026-12-18  
**Execution evidence updated:** 2026-12-20 (Asia/Ho_Chi_Minh)  
**Repository:** \`nguyenhothanhtuan19101978-creator/MysticOS\`  
**Branch at decision:** \`main\`  
**Reviewed HEAD at decision:** \`c7112665b4f25f10d880bbb9400960ae399b0733\`

## 1. Owner declaration and scope

The project owner has declared that MysticOS is a personal project under their sole ownership and operation, and that no separate corporate constituting instrument or independent enterprise D16 approval package exists outside the repository. This record adopts that declaration as the project's operating-scope decision. It is not a legal opinion, an external title search, or a claim about any third-party entity.

This is an additive current disposition. Historical continuity/audit records are retained as evidence of the earlier enterprise-governance assumption; they are not rewritten. From this decision date, the statuses below govern the active personal-project scope for the identifiers expressly listed. No other G0, G1, EP, CB, RQ, installer, production, or XOSOMB-local decision is changed by implication.

## 2. Active gate disposition

| Gate | Earlier recorded state | Current personal-project state | Boundary |
|---|---|---|---|
| G0-05 | OPEN — HARD BLOCKER | **N/A — PERSONAL PROJECT** | A separate corporate constituting instrument, issuer mandate, and enterprise authority chain are not project prerequisites under the owner-declared sole-owner model. This is not a PASS and does not assert that a legal instrument exists or is absent outside the project. |
| MysticOS governance D16 (isolated-staging authorization) | NOT GRANTED | **N/A — PERSONAL PROJECT** | Multi-party enterprise staging approval and independent service-owner sign-offs are not adopted for owner-operated personal development/testing. The owner may define and authorize the local test scope. This does not itself authorize public exposure, production deployment, or access to third-party systems. |
| AT-01–AT-10 as enterprise assurance/independent-approval gates | NOT_RUN / BLOCKED_NOT_AUTHORIZED | **N/A — PERSONAL PROJECT (enterprise gate framework)** | The formal enterprise evidence packages, independent approver roles, and governance acceptance regime are not applicable. N/A is not a test PASS and does not erase relevant engineering requirements described below. |

**Namespace boundary:** this disposition applies only to MysticOS governance D16. The XOSOMB archive-provider register's local D16 key (operational owner and alert destinations) is a separate item and is unchanged.

## 3. Technical controls retained for Reality Proof

The AT catalogue contains technical control objectives as well as enterprise evidence/approval prerequisites. The enterprise gate status is N/A; the following engineering behaviors remain active where they apply to the Reality Proof slice:

| Catalogue reference | Project-level technical requirement and current evidence |
|---|---|
| AT-01 — Object scope enforcement | The verifier uses the configured server-side loopback target; the Council bridge accepts only an empty request object and rejects caller-supplied target/resource selectors. Live verification exercised the fixed target \`http://127.0.0.1:5174/\`. |
| AT-02 — Provenance and integrity binding | **Live PASS:** the verifier validated the real browser artifact, screenshot digest/integrity, runtime observation, nonce, exact target URL, timestamp/freshness, attestation signature, and independently pinned expected fingerprint. The CLI returned \`verified=true\`, \`integrityValid=true\`, \`proofValid=true\`, \`targetUrlValid=true\`, matching actual/expected fingerprints, and \`REALITY_PROOF_ATTESTATION_SIGNATURE_VALID\`. |
| AT-03 — Role separation and mandate lifecycle | The generated RSA-3072 private/public key pair matched; an RSA sign/verify self-test passed and the live verifier signature was accepted by the public-key verification path. **Per-process secret isolation remains OPEN:** the integrated bootstrap starts child services with inherited \`process.env\`; this run did not demonstrate that the private key and bearer token are restricted to the verifier process only. Do not treat functional key-pair separation as proof of process-level least privilege. |
| AT-04 — Replay and idempotency | **Live replay PASS:** a fresh challenge returned HTTP 201; its first attestation returned HTTP 200; submitting the identical nonce again returned HTTP 403. A persistent SQLite nonce path was configured. Persistence across a full verifier restart was not separately exercised in this live run. |
| AT-05 — Payload quarantine and parser isolation | The live target was restricted to loopback hostname \`127.0.0.1\`. The exact target-host allowlist and browser request/redirect/subresource policy remain enforced. Network-level egress/SSRF controls for non-loopback targets were not tested and remain a production-readiness requirement. |
| AT-06 — Redaction and metadata leakage | Private keys, bearer tokens, nonce values, and sensitive target URL components were withheld from the recorded output and must not be emitted to logs, browser code, or committed files. Runtime secrets remain local and are not repository content. |
| AT-07 — Audit continuity and tamper detection | The configured SQLite nonce store consumed a live challenge and rejected its replay. Cross-restart recovery/backup behavior and broader independent enterprise audit-checkpoint coverage were not verified by this run. |
| AT-08–AT-10 | Enterprise restore/replica, legal-hold propagation, and disposition-completeness packages are outside the current Reality Proof runtime slice. No PASS or operational coverage is claimed for them. |

The focused Reality Proof test suite remains the project-level automated regression gate. The previously reported **22 test files / 148 tests PASS** is a dated automated-test result, not a substitute for the live execution evidence recorded below. This execution record does not claim that the complete focused test suite was rerun on 2026-12-20.

## 4. Reality Proof execution boundary

The owner requested real local verifier/bridge execution and signature/replay verification. The implementation provides separate Node services:

- Verifier: \`npm run reality-proof:verifier\`, default loopback listener \`127.0.0.1:5174\`.
- Council bridge: \`npm run reality-proof:council-bridge\`, default loopback listener \`127.0.0.1:5175\`.
- CLI signature smoke: \`npm run reality-proof:verify\`.
- Council bridge route: \`POST /__mysticos/council/reality-proof-verification\`, requiring an exact configured Origin and an empty JSON object.

The live integrated development configuration used explicit ports to avoid the Vite/Founder Auth port assignments:

| Component | Loopback endpoint used in this run |
|---|---|
| Caddy HTTPS reverse proxy | \`https://localhost:5173\` |
| Vite Command Center target | \`http://127.0.0.1:5174/\` |
| Reality Proof Council bridge | \`http://127.0.0.1:5175\` |
| Founder Auth service | \`http://127.0.0.1:5176\` |
| Reality Proof verifier | \`http://127.0.0.1:5180/__mysticos/reality-proof\` |
| Excel password service | \`127.0.0.1:61698\` (dynamically allocated for this run) |

The verifier used \`MYSTICOS_REALITY_TARGET_URL=http://127.0.0.1:5174/\`, \`MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS=127.0.0.1\`, and the persistent local SQLite nonce database path under \`%LOCALAPPDATA%\\MysticOS\\reality-proof\\\`. Its verifier port override was \`5180\`; the default \`5174\` would conflict with Vite. The bridge used port \`5175\`, verifier URL \`http://127.0.0.1:5180/__mysticos/reality-proof\`, and the exact allowed origins \`http://127.0.0.1:5174\` and \`https://localhost:5173\`. The second origin is the browser-facing Caddy HTTPS origin; the first is the configured target origin.

The verifier requires \`MYSTICOS_REALITY_TARGET_URL\`, \`MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS\`, \`MYSTICOS_REALITY_PRIVATE_KEY_PEM\`, \`MYSTICOS_REALITY_ACCESS_TOKEN\`, and \`MYSTICOS_REALITY_NONCE_DB_PATH\`. The bridge additionally requires \`MYSTICOS_REALITY_EXPECTED_FINGERPRINT\`, \`MYSTICOS_REALITY_PUBLIC_KEY_PEM\`, and \`MYSTICOS_REALITY_COUNCIL_BRIDGE_ALLOWED_ORIGINS\`; it uses the same bearer token.

These values are runtime inputs, not repository content. The private key and bearer token must not be committed, pasted into issue/comment text, or placed in any \`VITE_\` variable. The expected fingerprint must come from a separately reviewed baseline; it must not be derived from the fresh artifact during the same verification request.

## 5. Actual local execution evidence — 2026-12-20

The following results were produced on the owner's Windows machine from the local \`ui/command-center\` package root. They are a record of the supplied command output, not claims that GitHub Actions or CI ran.

### 5.1 Baseline and secret provisioning

- A local browser baseline candidate captured at \`2026-12-18T04:39:14.560Z\` was inspected before pinning. Its metadata identified a \`REAL_BROWSER_SCREENSHOT\` for \`http://127.0.0.1:5174/\`, title \`command-center\`, viewport \`1280 × 720\`, \`REALITY_STATE=OBSERVED\`, and high confidence. Its JSON and PNG structure/signature/CRC/inflate checks passed, and the paired UI screenshot was visually reviewed.
- The pinned expected fingerprint used by the runtime was \`3848ab59dc8230b51e75fb3022bdbfb5104246ac3a66c1f9e50a2365d4c37144\`.
- A new RSA-3072 key pair and a 32-byte cryptographically random access token were generated locally. The public and private keys matched; RSA sign/verify self-test passed.
- The local secret file was written under \`%LOCALAPPDATA%\\MysticOS\\reality-proof\\reality-proof-local-secrets.ps1\`. Its AST contained exactly 11 literal environment assignments with zero parse errors. Its protected NTFS ACL was verified to grant FullControl only to SYSTEM and the current account; secret values were not recorded here.
- Founder Auth preflight reported **15 passed, 0 failures, 4 warnings**. The four warnings concerned the preflight application's inability to verify Windows ACLs; separate Windows inspection of the credential, identity registry, session database, and service nonce database showed the current account and SYSTEM with FullControl. The local secret file ACL was also checked independently.
- \`npm run mysticos:bootstrap:check\` passed after provisioning and after the port/origin corrections. It reported that no services were started and no files were changed during those check-mode runs.

### 5.2 Integrated runtime startup

The approved \`npm run dev\` path started the integrated local runtime successfully:

- Caddy accepted a loopback TCP connection on port 5173 and loaded the managed localhost certificate.
- Founder Auth listened on \`127.0.0.1:5176\`.
- Reality Proof verifier listened on \`127.0.0.1:5180\`.
- Reality Proof Council bridge listened on \`127.0.0.1:5175\` with two allowed origins.
- Excel password service became ready on dynamically allocated loopback port \`61698\`.
- Vite 8.1.5 became ready on \`http://127.0.0.1:5174/\`.

The first integrated launch reported that durable idempotency was not configured for the separate Vite council-reality-inspection plugin because its two environment variables had not yet been loaded into that parent PowerShell session. After loading the previously provisioned encryption key and persistent store directory before npm run dev, the subsequent runtime no longer emitted that warning; live first-use, same-process replay, and process-restart replay evidence is recorded in §5.5. This path is distinct from the Reality Proof verifier's SQLite nonce store and the Council Bridge attestation route. Zalo OAuth remained disabled because its callback hostname and app credentials were not configured.

### 5.3 Live verifier signature and replay

The command \`npm run reality-proof:verify\` completed with exit code 0. The verifier smoke-test accepted the live capture at:

- \`verifiedAt=2026-12-19T22:24:27.722Z\` (UTC).
- Actual and expected fingerprint both matched the pinned fingerprint recorded above.
- Returned reasons included \`INTEGRITY_VALID\`, \`PROOF_VALID\`, \`TARGET_URL_VALID\`, \`REALITY_PROOF_VERIFIED\`, and \`REALITY_PROOF_ATTESTATION_SIGNATURE_VALID\`.

A separate live nonce exercise against verifier port 5180 recorded:

| Operation | Observed result |
|---|---|
| Request fresh challenge | HTTP **201** |
| First attestation with that nonce | HTTP **200** |
| Re-submit the identical nonce | HTTP **403** |

The replay test process exited with code 0. This proves single-use rejection for the exercised live nonce; it does not independently prove database recovery after a full service restart.

### 5.4 HTTPS Council Bridge verification

A new empty-object POST was sent to \`https://localhost:5173/__mysticos/council/reality-proof-verification\` with Origin \`https://localhost:5173\` and \`Sec-Fetch-Site: same-origin\`. The request traversed the locally validated Caddy TLS endpoint and Vite proxy to the Council bridge.

Observed response and checks:

| Check | Result |
|---|---|
| HTTP response | **200** |
| Response kind | \`DURABLE_REALITY_PROOF_VERIFICATION\` |
| \`verified\` | **true** |
| \`integrityValid\` | **true** |
| \`proofValid\` | **true** |
| \`targetUrlValid\` | **true** |
| Actual/expected fingerprint equality | **true** |
| Signature-valid reason present | **true** |
| \`verifiedAt\` parses as a timestamp | **true** |
| TLS certificate validation | **Enabled; no bypass used** |

The HTTPS Council Bridge request was repeated after correcting a PowerShell-only timestamp assertion error; the second request independently returned HTTP 200 and all eight response checks passed. The first HTTP 200 was not treated as sufficient evidence by itself.

### 5.5 Council Reality Inspection durable idempotency — live and process-restart verification

This is a separate runtime capability from Reality Proof attestation nonce consumption in §5.3. The verifier's SQLite nonce database and the Council Reality Inspection encrypted file store have different purposes, formats, and replay semantics.

The local Vite runtime was provisioned with both required settings before startup:

- MYSTICOS_REALITY_IDEMPOTENCY_STORE_DIR resolved to %LOCALAPPDATA%/MysticOS/council-reality-idempotency/records.
- MYSTICOS_REALITY_IDEMPOTENCY_ENCRYPTION_KEY was loaded from the existing local-only %LOCALAPPDATA%/MysticOS/reality-proof/reality-idempotency-key.ps1. Its format was verified as 32 bytes represented by 64 lowercase hexadecimal characters. The key value is not recorded here.
- The store directory ACL was inspected and granted FullControl to SYSTEM and the current account, with no inherited entries. The key file also granted FullControl to SYSTEM and the current account; an additional logon-session SID ACE with ReadAndExecute was observed but was not mapped to the active token. No ACL was changed. The per-record NTFS ACL was not separately inspected in this run.

The live endpoint was POST http://127.0.0.1:5174/__mysticos/council/reality-inspection, with a newly generated 64-character lowercase SHA-256 operation identity and an empty JSON body.

**First operation and same-process replay (2026-12-20):**

| Check | First request | Repeated request |
|---|---|---|
| HTTP status | **200** | **200** |
| X-Council-Operation-Mode | DURABLE_IDEMPOTENT | DURABLE_IDEMPOTENT |
| X-Council-Operation-Replayed | false | true |
| Operation identity acknowledgement | Exact match | Exact match |
| Artifact response | Valid | Same serialized artifact and same proofId |

The completed encrypted record was present in the persistent store and measured **1,867 bytes**.

**Process-restart persistence (2026-12-20):**

- The integrated runtime's old service tree was stopped through its console control path. The six monitored loopback ports were confirmed free before restart.
- The same previously provisioned encryption key and store directory were loaded into the new parent PowerShell process before starting npm run dev. The completed operation record was confirmed present before replay.
- The exact same operation identity was submitted after the new Vite process became reachable. The response was HTTP **200**, declared DURABLE_IDEMPOTENT, set X-Council-Operation-Replayed: true, and echoed the exact operation identity. The returned artifact had valid=true and a non-empty proofId.
- The encrypted record's SHA-256 hash and byte length were unchanged across the post-restart replay; its size remained **1,867 bytes**. This demonstrates same-host process-restart recovery with the same local key and persistent directory, not cross-host recovery.

**Boundaries retained:**

- The filesystem adapter is single-host. Multi-host/distributed reservation, shared storage coordination, key rotation, backup/restore recovery, and automatic resolution of abandoned IN_PROGRESS records are not established by this test. The implementation intentionally fails closed for unresolved IN_PROGRESS records rather than automatically recapturing.
- The endpoint is registered through Vite's development-server middleware. This local test does not deploy or authorize a production endpoint.
- The additional logon-session SID ACE on the key file remains an ACL-hygiene follow-up; it was not modified during this run.
- This process-restart test does not verify the separate Reality Proof SQLite nonce database across verifier restart. That remains an independent open item in §6.2.

**Runtime conclusion:** local Reality Proof browser capture, attestation signature verification, fingerprint binding, single-use nonce replay rejection, the HTTPS Council Bridge verification path, and Council Reality Inspection file-backed durable idempotency (including same-host process-restart replay) passed in this execution. This is local runtime evidence, not a production-readiness approval.

## 6. Remaining boundaries and change control

The following items remain open and must not be inferred as passing from this live run:

1. **Per-process secret isolation:** the integrated bootstrap's child-process environment inheritance means this run did not establish least-privilege confinement of the private key and bearer token to only the verifier process. This requires a separate engineering hardening change and verification.
2. **Reality Proof verifier nonce durability across restart:** a persistent SQLite path was configured and live nonce replay was rejected, but a verifier shutdown/restart recovery test was not performed. The Council Reality Inspection file-store restart test in §5.5 is a separate mechanism and does not close this item.
3. **Council Reality Inspection idempotency:** **local single-host live and process-restart replay PASS (2026-12-20)** as recorded in §5.5. Cross-host/distributed idempotency, production deployment, key rotation, backup/restore recovery, and record-file NTFS ACL inspection remain unverified.
4. **Production readiness:** authenticated external routing, TLS beyond the local Caddy profile, network egress/SSRF controls, service identity, rate limiting, key/secret rotation, monitoring, and deployment-specific persistence/backup/restore controls remain separate work.
5. **Zalo OAuth:** remains disabled pending an HTTPS callback hostname and app credentials.

G0-05 and MysticOS governance D16 remain **N/A — PERSONAL PROJECT**, not PASS. AT-01/02/04 have live local evidence for the specific behaviors described above; this does not promote the enterprise AT-01–AT-10 gate framework to PASS. AT-03 remains open for process-level secret isolation, AT-05 network-level egress/SSRF readiness remains open, and AT-08–AT-10 remain outside this runtime slice.

This record updates execution evidence only. It does not alter the applicability of G0-05, MysticOS governance D16, XOSOMB local D16, any unlisted gate, or historical audit checkpoints. No source-code change or production deployment is implied by this documentation update.
