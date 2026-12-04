# XOSOMB Free Dual-Provider Checkpoint Archive Design

Status: **DESIGN ONLY — NO DESTINATIONS CREATED; NO DATA TRANSFERRED; NO BILLING AUTHORIZED**
Milestone: P5.DO.3c.23
Date: 2026-12-04
Related:
- `XOSOMB_AUDIT_CHECKPOINT_ARCHIVE_PLAN.md`
- `XOSOMB_PERSONAL_CLOUD_DRIVE_ALTERNATIVE_ASSESSMENT.md`
- `XOSOMB_ARCHIVE_PROVIDER_SELECTION_APPROVAL_GATE.md`
- `XOSOMB_PRODUCTION_READINESS_REVIEW.md`

## 1. Purpose and decision

Evaluate a zero-recurring-cost-oriented arrangement for retaining signed XOSOMB audit checkpoint packages without creating a paid cloud account or disturbing historical MysticOS application data.

Proposed topology:
1. **Primary owner-controlled archive/index:** a new personal GitHub Private repository dedicated only to XOSOMB checkpoint archive metadata, manifests, verification instructions and release indexes.
2. **Binary package storage:** attach each canonical checkpoint package to a GitHub Release in that dedicated repository. Do not commit large binary packages into the Git object database.
3. **Secondary owner-controlled copy:** manually copy each verified package to a newly created, visible, private folder in the owner's personal Google Drive. This folder must be separate from all historical MysticOS application-data folders.
4. **Local source copy:** retain a verified local copy under the controlled archive workspace. Cloud copies do not replace local verification or restore procedures.

This topology is a practical redundancy proposal, not an independent WORM archive. Both destinations remain under the same individual owner's control and can be deleted or compromised through owner-account compromise. It does not satisfy B5 independent administration/key custody and does not change production readiness.

## 2. GitHub repository and Releases design

- Create a new personal-owned **Private** repository solely for checkpoint archive packages. Do not reuse the MysticOS application repository or mix application source, secrets or unrelated files into the archive repository.
- Store only small text-based indexes, canonical manifests, public trust metadata and operator documentation in Git commits.
- Attach package binaries to versioned GitHub Releases, with one release per checkpoint or a documented bounded batch policy. Use unique immutable checkpoint IDs and sequence numbers; do not replace an existing release asset.
- Keep every release asset below the currently documented 2 GiB per-asset ceiling and each release within the currently documented 1,000-asset ceiling. Treat published limits and account features as subject to change; re-check official policy before implementation.
- Do not commit archive binaries into normal Git history: GitHub documents a 100 MB per-file object limit and recommends keeping repositories ideally below 1 GB (under 5 GB strongly recommended).
- If GitHub's immutable-release setting is available for the actual personal repository at no added cost, evaluate and enable it only after the setting's scope and behavior are verified. Immutable release assets/tags are defense-in-depth, not WORM: repository/account deletion, owner-account takeover or service suspension remain possible.
- Do not use Git LFS, GitHub Packages, Actions artifacts/cache, Actions runners, paid APIs, paid storage, paid add-ons or any feature that could create a charge. Do not enable billing or upgrade. Do not automate publication in this milestone.
- Private visibility must be confirmed on the actual destination before any data is uploaded. Do not invite collaborators or broaden access.

## 3. Google Drive secondary-copy design

- Use a **new visible private folder** created by the owner specifically for XOSOMB checkpoint exports. Its name/path must be clearly distinct from all historical MysticOS application-data folders.
- Never reuse, rename, move, reorganize, overwrite, delete, sync or repurpose historical application-data folders or files. Their contents may be valuable legacy data and their current use is not established.
- Do not use the hidden `appDataFolder`; it is app-scoped/hidden and is unsuitable as the owner's transparent manual archive destination.
- Copy only packages that have already passed local byte-integrity and cryptographic verification. Include only signed checkpoint data, canonical manifests, and non-secret public trust material required for independent verification.
- Use sequence/checkpoint-specific filenames and prohibit overwrite. Maintain a local export ledger recording destination filename, expected byte length, SHA-256, checkpoint ID, sequence, signature verification result and copy date.
- After any restore/download, verify exact bytes, SHA-256, Ed25519 signature against independently trusted public keys, key status/revocation and sequence/hash-chain continuity. Fail closed on any mismatch.
- Check actual free account quota before the proof-of-concept and before future copies. Google account storage is shared across Drive, Gmail and Photos; public advertised quota does not establish current headroom. Stop before quota exhaustion. No paid storage upgrade or billing change is authorized.
- The folder is secondary owner-controlled redundancy only. Consumer Drive is mutable and has finite recovery; it is not WORM or an independent administration domain.

## 4. Package and cryptographic format

Each package must preserve exact canonical bytes and include:
- canonical signed checkpoint envelope and stable archive/checkpoint identity;
- sequence number, schema/algorithm versions, previous-chain reference and checkpoint hash/Merkle root;
- SHA-256 manifest for every package file and the package itself;
- Ed25519 signature and key ID/version references;
- public trust material and key lifecycle/revocation metadata needed for verification, obtained out of band;
- a concise README describing verification and restore steps.

Never place signing private keys, archive encryption private keys, OAuth tokens, passwords, MFA/recovery codes, personal access tokens or other secrets in GitHub or Drive. The public key in the package is not itself a trust anchor. Resolve trust from a separately maintained trusted-key source. Preserve historical keys for verification and fail closed for unknown/revoked keys.

## 5. Cost and account safety guardrails

- Target recurring cost: USD 0/month; hard stop before any charge, billing activation, paid upgrade or paid feature.
- Public GitHub Free/private-repository and Releases limits are policy facts, not a guarantee of unlimited practical storage or future unchanged terms. Confirm the actual account/repository eligibility and current terms before use.
- Do not use Git LFS, Packages, Actions artifacts, Actions compute, paid runners, external paid APIs, or paid cloud storage.
- Do not create a cloud account for this proposal. Do not connect OAuth or create an automated integration.
- If the actual free quota, account eligibility, private access, immutable-release controls or zero-charge behavior cannot be confirmed, stop and keep the archive local; do not improvise a paid workaround.

## 6. Synthetic-only proof-of-concept acceptance criteria

No real XOSOMB checkpoint or historical MysticOS Drive data may be used in the first proof-of-concept. After separate explicit approval to create the destinations, use synthetic test bytes only and verify:

1. The new GitHub repository is personal-owned and Private; no collaborators or public exposure exist.
2. Release asset upload/download works without enabling paid features or billing; record actual asset size and account limits.
3. If immutable Releases are available, verify the exact setting and test the documented protection scope without claiming whole-repository immutability.
4. The Drive destination is a new visible private folder and demonstrably separate from all historical application-data folders.
5. The synthetic package is copied manually to both destinations without overwrite or automation.
6. Downloaded bytes from each destination exactly match the source bytes and SHA-256 manifest.
7. Ed25519 signature, out-of-band trusted-key resolution, key status, sequence and chain continuity verify after restore.
8. A negative test with altered bytes fails closed.
9. A restore drill reconstructs the synthetic package using only the documented package and trusted public material, without relying on the source application database.
10. No billing event, upgrade, paid feature, OAuth grant, or unexpected permission broadening occurred.

Passing this test establishes only a synthetic workflow for owner-controlled redundancy. It does not establish WORM, independent custody, production durability, disaster recovery RPO/RTO or B5 closure.

## 7. Approval boundaries

This document authorizes documentation and design only. It does **not** authorize:
- creating the GitHub repository or Releases;
- creating a Google Drive folder or connecting a Drive account;
- inspecting, moving, modifying or uploading any existing Drive content;
- uploading real checkpoint packages or any application/evidence data;
- OAuth, tokens, automation, scheduled jobs, GitHub Actions, external APIs or production code integration;
- billing activation, paid upgrade, paid storage or any expenditure;
- enabling live XOSOMB capture, scheduler, endpoint, production publisher or research ingestion.

Each destination creation and each real-data transfer requires separate explicit owner approval after the synthetic proof-of-concept and cost/privacy checks. Historical MysticOS Drive data remains out of scope and must remain untouched.

## 8. Residual risks and production decision

- GitHub and personal Google Drive are not independent administration domains when controlled by the same individual owner.
- Both accounts can be suspended, compromised or deleted; neither provides the required independently governed WORM archive in this design.
- GitHub immutable-release protections, if available, do not make the repository/account undeletable.
- Consumer Drive is mutable and has finite version/trash recovery.
- No provider-side account-specific quota, configuration, access, immutability, retention or restore evidence has been collected.
- This design does not provide an independent signing-key custody service, trusted timestamp, off-host WORM retention, guaranteed RPO/RTO or independently administered audit logs.

**Decision:** suitable only as a candidate low-cost owner-controlled dual-copy proof-of-concept. B5 remains open. B1/B2, B4 and B6 remain unresolved. Production readiness remains **BLOCKED**.

## 9. 3c.23 checklist

- [x] Define separate GitHub Private repository + Releases primary topology.
- [x] Define separate visible private Google Drive folder as manual secondary copy.
- [x] Preserve historical MysticOS Drive application-data folders; prohibit reuse or mutation.
- [x] Define package integrity, cryptographic verification and fail-closed restore requirements.
- [x] Define zero-charge guardrails and exclusions for LFS, Packages, Actions artifacts/compute and paid services.
- [x] Define synthetic-only acceptance tests and separate approval gates.
- [x] Preserve B5 and production readiness as open/BLOCKED.
- [ ] Owner separately approves creation of synthetic proof-of-concept destinations.
- [ ] Verify actual account quota, private visibility, feature availability and zero-charge eligibility.
- [ ] Execute and record synthetic upload/download/restore tests before any real data transfer.
