# Mystic Number Lab — signed research approval envelope

Checkpoint: **P5.9.4 — verifier foundation only**

Status: implementation and test contract. No Production trust store, real
approver identity, private signing key, signed approval or Production
execution authority is provisioned by this checkpoint.

## Trust boundary

The verifier is Node-only under `ui/command-center/scripts/`. It must not be
imported into the browser UI or used as a client-side authorization decision.

The trust store is supplied independently by its caller. Its schema is:

- Root: exactly `schemaVersion`, `keyring`, `principals`.
- `schemaVersion`: `1`.
- `keyring`: the existing release keyring v1 schema, unchanged:
  `schemaVersion`, `keys`; each key retains `keyId`, `algorithm`,
  `publicKeyPem`, `status`, `notBefore`, `notAfter`, `verifyUntil`.
- Each principal grant has exactly `signerId`, `keyId`, `roles`,
  `subjectTypes`, `scopeDigests`.

A grant authorizes only its exact signer/key pair, listed roles, listed
subject types and listed SHA-256 scope digests. Duplicate bindings, unknown
key IDs, duplicate list members and unexpected fields fail closed. Key
lifecycle and Ed25519 public-key validation reuse
`scripts/release-keyring-policy.mjs`; the release signature format itself
is not reused.

## Signed envelope

Schema v1 contains exactly:

`schemaVersion`, `approvalId`, `subjectType`, `subjectDigest`, `scopeDigest`,
`signerId`, `signerRole`, `keyId`, `algorithm`, `approvedAt`, `expiresAt`,
`signature`.

The signature covers all fields except `signature`. The signed bytes are
domain-separated with:

`MysticOS Mystic Number Lab research approval v1`

The payload is canonical JSON with recursively sorted object keys, stable
array order, finite JSON numbers only and no undefined/non-JSON values.
The envelope uses Ed25519 and a canonical Base64 encoding of exactly 64
signature bytes. Timestamps are canonical UTC ISO strings with millisecond
precision.

Verification requires independently supplied expected values for
`subjectType`, `subjectDigest` and `scopeDigest`. The signed claims alone
cannot choose the evidence or scope that the caller intends to approve.

## Verification requirements

The verifier rejects:

- unknown/missing envelope or trust-store fields;
- invalid digest, timestamp, identifier or signature encodings;
- subject or scope mismatch against caller-supplied evidence;
- signer/key/role/subject/scope combinations absent from the external grant;
- revoked, unknown, not-yet-valid or expired keys;
- approvals not yet effective or past their expiry;
- invalid Ed25519 signatures and modified signed fields.

`expiresAt` is exclusive: verification rejects when `now >= expiresAt`. Research approvals require an `active` key at verification time; `retired` keys are rejected even when the shared release keyring permits historical release-signature verification within `verifyUntil`.

## Limitations and explicit non-authority

`approvedAt` is a signed claim, not a trusted timestamp. This contract does
not prove when a signature was created, whether a human reviewed the evidence,
or whether the external trust store was distributed securely.

Research approvals require the signing key to have `active` status at
verification time. A `retired` key is rejected even when the shared release
keyring permits verification of historical release signatures within
`verifyUntil`. Consequently, research approvals under a key become invalid
when that key is retired. This research-specific rule does not modify the
shared release keyring policy.

The module returns a verification result only. It does not create a run
capability, set any `ResearchPreflight` fact, construct a production
composition, execute P4, sign approvals, provision keys or unlock Production
Run. Synthetic test keypairs are ephemeral and must never be promoted to
Production trust material.
