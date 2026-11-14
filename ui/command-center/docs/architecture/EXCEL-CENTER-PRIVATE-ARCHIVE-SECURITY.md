# Excel Center — Private GitHub Archive Security Design

## Status

- Branch: `feat/excel-center-private-archive`
- Baseline: current `main` (2026-11-14)
- Scope of this change: architecture and security contract only.
- No workbook, employee record, phone number, driver-license data, vehicle record, credential, or encryption key is stored in this commit.

## Verified current behavior

The Excel Center already has a browser-side archive implementation in
`src/features/excel-center/workbookArchiveStore.ts`.

- The store parses XLSX bytes and normalizes worksheet data before opening a write transaction.
- It writes the original workbook bytes and normalized worksheet records to IndexedDB.
- The current archive record contains plaintext workbook bytes and worksheet values.
- IndexedDB is scoped to a browser origin/profile. It is not a cross-device backup and is not GitHub synchronization.
- No AES-GCM encryption or GitHub archive transport was found in the inspected Excel Center implementation.

**Security implication:** existing IndexedDB archive data must be treated as sensitive plaintext at rest. Do not upload existing IndexedDB records or real workbooks to GitHub until the encryption and migration work is implemented and verified.

## Goals

1. Use the existing Private repository `nguyenhothanhtuan19101978-creator/MysticOS`; do not create another repository.
2. Keep `main` unchanged while implementation is developed on `feat/excel-center-private-archive`.
3. Store only authenticated ciphertext in GitHub. Never store plaintext workbooks or normalized personnel/vehicle records in Git.
4. Preserve the original XLSX bytes and normalized data after encryption/decryption round trips.
5. Keep encryption secrets outside GitHub, source code, browser persistent storage, logs, crash reports, and exported diagnostics.
6. Make backup and restore verifiable, versioned, and recoverable without silently overwriting a newer archive.

## Proposed encrypted archive envelope

Each archived workbook should be encrypted client-side before any network request.

Envelope metadata (non-secret):
- format identifier and schema version;
- opaque random archive ID (not a filename containing personal information);
- cipher identifier: AES-256-GCM;
- KDF identifier and parameters;
- unique random salt for key derivation;
- unique random 96-bit IV/nonce for each encryption;
- ciphertext byte length and ciphertext SHA-256;
- created-at timestamp (UTC);
- optional opaque application/workbook schema version.

Encrypted payload:
- original XLSX bytes;
- normalized worksheet records;
- any metadata that could reveal personnel, phone, driver-license, route, or vehicle information.

Use Web Crypto API AES-GCM with authenticated additional data binding the envelope format/version and archive ID. Generate a fresh salt and nonce for every archive encryption. Never reuse an AES-GCM nonce with the same key.

Key derivation:
- Derive an AES-256-GCM key from a user-held high-entropy passphrase using PBKDF2-HMAC-SHA-256 with a unique random salt and a reviewed work factor.
- Store the KDF name, salt, and work factor in the envelope; never store the passphrase or derived key.
- The work factor must be benchmarked on supported devices and reviewed before release. Do not silently lower it to make a slow device pass.
- Prefer a long, unique passphrase. A weak passphrase cannot be made strong by encryption.
- Keep the unlocked key only in memory; clear references on explicit lock, logout, and application teardown where practical. Do not persist it in localStorage, sessionStorage, IndexedDB, URL parameters, or logs.

A future key-management design may replace passphrase derivation with a user-managed recovery key, but that must be a separately reviewed migration. Do not invent or silently escrow a recovery key.

## GitHub storage boundary

- GitHub stores encrypted archive blobs and minimal non-sensitive manifests only.
- Never use filenames, commit messages, branch names, issue titles, or logs that expose employee names, phone numbers, license numbers, vehicle identifiers, or route assignments.
- Never place a GitHub Personal Access Token or private key in source, `.env.example`, a committed config file, browser localStorage, or a workbook.
- Use an approved server-side credential broker / GitHub App installation flow with least-privilege repository and path scope. A browser must not receive a long-lived repository write token.
- Do not use a public repository, gist, release asset, issue, or pull-request comment for archive payloads.
- The target repository is Private, but Private visibility is not a substitute for encryption.

## Required implementation sequence

### Phase A — Local encryption and migration

1. Add a small, typed Web Crypto encryption module with explicit versioned envelope types.
2. Add tests for successful round trip, wrong passphrase, ciphertext tampering, malformed envelope, unsupported version, unique salt/nonce generation, and large workbook payloads.
3. Change the IndexedDB archive store so new records are encrypted before persistence; do not keep plaintext normalized worksheet records in separate object stores.
4. Design an explicit migration for existing plaintext IndexedDB records:
   - require the user to unlock/set up encryption;
   - encrypt each record and verify decryption/hash before committing;
   - retain the old record until the encrypted replacement is verified;
   - make migration resumable and idempotent;
   - provide a clear failure state and never delete the only readable copy.
5. Add a lock state and ensure archive previews/list metadata do not leak sensitive fields while locked.
6. Verify that import, list, reload, download-original, and export workflows still work after lock/unlock.

### Phase B — GitHub encrypted backup

1. Define an archive transport interface independent of UI and GitHub API details.
2. Implement GitHub transport through a server-side GitHub App or equivalent protected service; no long-lived PAT in the browser.
3. Write only ciphertext and non-sensitive envelope metadata to a dedicated path such as `private-archives/excel-center/`.
4. Use opaque IDs and deterministic conflict checks; never overwrite an existing archive without an explicit version/ETag check.
5. Verify uploaded ciphertext hash and perform a restore/decrypt/parse verification before reporting backup success.
6. Record backup receipt metadata without storing sensitive workbook contents.
7. Add retry, rate-limit, partial-failure, and interrupted-upload tests.

### Phase C — Operational readiness

- Add explicit backup/restore status and last verified backup time.
- Add a recovery procedure and document that loss of the passphrase may make ciphertext unrecoverable.
- Add independent backup/retention policy; GitHub must not be the only copy.
- Review repository permissions, GitHub App permissions, audit logs, and secret rotation.
- Run security review and full Excel Center regression suite before enabling real-data backup.

## Non-goals / prohibited shortcuts

- No plaintext XLSX, CSV, JSON export, screenshots, or normalized personnel records in GitHub.
- No encryption key or passphrase committed to the repository.
- No claim that IndexedDB is encrypted until the migration and encrypted-store implementation pass tests.
- No claim that GitHub backup works until a real encrypted upload and verified restore succeed.
- No direct browser upload using a long-lived personal access token.
- No automatic deletion of local archives after upload.
- No modification of the canonical `CSDL.xlsx` source file as part of archive setup.

## Acceptance criteria

- A repository scan and test fixture prove that only ciphertext and approved metadata reach GitHub.
- Wrong passphrases and tampered ciphertext fail closed.
- Existing local records remain recoverable throughout migration.
- A verified restore reproduces the original XLSX bytes exactly and preserves normalized data.
- No secret is present in Git history, build output, logs, or browser persistent storage.
- Main remains unchanged until a reviewed pull request is approved and merged.
## Phase A2 implementation — encrypted IndexedDB v2

The SecureWorkbookArchiveStore implementation upgrades the existing database to version 2 while preserving the original v1 object stores:

- Legacy stores `workbook-archives` and `worksheet-data` remain present and are never deleted by the migration.
- New stores `vault-meta`, `encrypted-workbook-archives`, and `encrypted-worksheet-data` hold vault metadata and authenticated ciphertext.
- Workbook bytes, filenames, worksheet names, cell values, formulas, and worksheet metadata are encrypted as payloads. Only opaque record identifiers, format/version fields, random salt/nonce material, and ciphertext remain outside the encrypted payload.
- Vault credentials contain a PBKDF2 salt and an AES-GCM encrypted verifier; they do not contain the passphrase or a persisted key.
- The application unlocks once per mounted work session and exposes an explicit Lock vault action. Unmounting the import screen locks the in-memory session.
- Legacy migration is idempotent and per-workbook. It checks source byte length and worksheet count, writes the encrypted archive and its worksheet records in one transaction, then verifies the original workbook bytes and every normalized worksheet payload after decrypting. A later migration run repeats those read-back checks for records already marked migrated instead of trusting their presence alone.
- Migration failures stop without deleting or modifying legacy records. A failed legacy migration does not prevent access to already-encrypted records after the vault has unlocked.

**Important operational limitation:** migrated v1 plaintext records are intentionally retained as a recovery copy. Therefore migration alone does not mean the browser profile contains no plaintext legacy data. Deletion of those old records is a separate, explicit and backed-up cleanup operation; it is not performed automatically.

The secure store is now the access path used by the General Workbook Import screen. The original v1 store module remains in the codebase for legacy migration and compatibility; new imports through the screen are written to the encrypted v2 stores.

### A2 browser smoke verification

A real-browser smoke harness is available at `tools/excel-center/verify-secure-store-browser.ts`. It uses a uniquely named temporary IndexedDB database and a synthetic XLSX fixture; it does not open or modify the default Excel Center database.

Run it from `ui/command-center` with the Vite development server running:

```powershell
# Terminal 1
npm run dev -- --host 127.0.0.1 --port 5173

# Terminal 2
npm run test:excel-center:browser-smoke
```

If Playwright Chromium is not installed on the machine, install the browser once with `npx playwright install chromium`. To use a different Vite origin, set `EXCEL_CENTER_TEST_BASE_URL`.

The harness verifies v1-to-v2 migration, exact XLSX byte read-back, normalized worksheet read-back, retention of the original plaintext recovery copy, encrypted-store absence of the synthetic content/filename/passphrase, new encrypted imports, manual lock, a fresh store instance starting locked after the prior instance closes, rejection of a wrong passphrase, successful unlock, and read-back verification on a repeated migration. It deletes only its uniquely named temporary test database after the run. A passing smoke test is still not a substitute for a backup before migrating a real browser profile.
