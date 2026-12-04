# XOSOMB Personal Cloud Drive Alternative Assessment

Status: **ASSESSMENT COMPLETE — SECONDARY COPY ONLY; NOT AN INDEPENDENT IMMUTABLE ARCHIVE**
Milestone: P5.DO.3c.21
Review date: 2026-12-04
Owner constraints: personal account ownership, baseline encryption/private access, simplest solution, recurring USD 0/month target.

## 1. Executive finding

Consumer personal cloud drives are a simpler and potentially zero-recurring-cost way to keep an owner-controlled copy of signed checkpoint files. They are not equivalent to an independently administered append-only/WORM archive.

**Recommended architecture disposition:** if the owner already has an eligible personal account with unused free quota, a manually controlled private folder in that account may be assessed as an additional export/continuity copy. Do not treat it as B5 closure, immutable archive, trusted timestamp, independent custody or a production archive provider.

No account has been accessed, no quota checked, no file uploaded, and no provider selected.

## 2. Provider comparison

| Service | Published free capacity | Encryption at rest / transit | Personal/private model | Relevant limits and caveats |
|---|---|---|---|---|
| Google Drive personal | 15 GB shared across Google Drive, Gmail and Google Photos | Google states Drive files are AES-256 encrypted at rest and in transit | Personal My Drive; owner can keep a folder private and share only deliberately | Quota is shared with Gmail/Photos. Owner can edit/delete. Trash items are permanently deleted after 30 days unless restored. For non-Google files, older versions may be deleted after 30 days or 100 newer versions unless explicitly kept forever. |
| OneDrive Personal | 5 GB shared Microsoft cloud storage across files/photos and Microsoft services | Microsoft states each file is AES-256 encrypted at rest and TLS protects transit | Personal Microsoft account; files can be kept private unless shared | Version history is finite and depends on service/configuration; not a retention lock. |
| Dropbox Basic | 2 GB | Dropbox states AES-256 at rest and SSL/TLS in transit | Personal account; account content is private unless user shares it | Free capacity is small. Paid-plan version/recovery periods must not be assumed to apply to Basic. |

### Official sources

Google:
- Storage quota (15 GB shared): https://support.google.com/googleone/answer/9312312
- Drive encryption at rest/in transit: https://support.google.com/drive/answer/10519333
- Trash deletion after 30 days: https://support.google.com/drive/answer/14933051
- Version history and Keep forever behavior: https://support.google.com/drive/answer/2409045
- Drive file spaces and appDataFolder: https://developers.google.com/workspace/drive/api/guides/about-files
- appDataFolder is hidden, app-only, and deleted when the user uninstalls the app: https://developers.google.com/workspace/drive/api/guides/appdata

Microsoft:
- Free personal storage 5 GB: https://support.microsoft.com/en-au/onedrive/microsoft-storage-faqs
- OneDrive encryption at rest and TLS: https://support.microsoft.com/en-au/onedrive/how-onedrive-safeguards-your-data-in-the-cloud
- Version history depends on configuration and retention period: https://learn.microsoft.com/en-us/graph/api/driveitem-list-versions

Dropbox:
- Basic free 2 GB and plan comparison: https://www.dropbox.com/plans
- Encryption and private-account description: https://www.dropbox.com/features/security
- AES-256 at rest and SSL/TLS in transit: https://www.dropbox.com/business/trust/security/architecture

Public vendor documentation establishes advertised product behavior only. It does not prove the owner's account eligibility, remaining quota, current security settings, residency selection or account recovery readiness.

## 3. Security and integrity analysis

### What personal cloud drives can provide
- Personal-account control and ordinary account recovery options.
- Provider-managed encryption at rest and TLS in transit.
- Private-by-default file storage with deliberate sharing controls.
- A convenient off-device copy and user-initiated download/export.
- Some version history or recycle-bin recovery, subject to plan and finite retention.

### What they do not establish
- WORM/object-lock retention or protection from the account owner/admin deleting or replacing content.
- An independent administrative domain separate from the personal account owner.
- A separately administered immutable audit log.
- Permanent retention of every historical version.
- An independently trusted timestamp.
- Protection against account takeover, owner credential compromise or provider account suspension.
- A verified restore drill or guaranteed RPO/RTO.

Google Drive's appDataFolder is specifically not recommended for this archive: it is hidden from the user interface, accessible only to the creating app, and deleted when that app is uninstalled. Use a user-visible personal folder if an owner-controlled export copy is ever approved.

Provider-managed AES encryption is not the same as end-to-end/zero-knowledge encryption. The provider operates the service and its encryption infrastructure. Do not place secrets or private signing keys in the drive.

## 4. Proposed minimal use, if separately approved

Role: **owner-controlled secondary export copy only**.

Suggested structure:
```
MysticOS-XOSOMB-Checkpoint-Export/
  YYYY/
    checkpoint-sequence-000001.json
    checkpoint-sequence-000002.json
    trust-material/
    export-manifest.json
```

Operational constraints:
1. Export only canonical signed checkpoint envelopes and the minimum public trust/revocation material required for independent verification.
2. Do not upload private signing keys, credentials, MFA recovery codes, passwords or unrelated lottery evidence.
3. Keep the destination folder private; no public or anyone-with-link sharing.
4. Never overwrite an existing checkpoint filename. Use a new sequence-specific filename and preserve the original bytes.
5. Generate/retain a local SHA-256 export manifest and verify the downloaded bytes after restore.
6. Verify Ed25519 signatures, trusted key version/revocation status, sequence continuity and checkpoint payload digest after export and restore.
7. Maintain a separate owner-controlled local copy; do not make the cloud drive the only copy.
8. If free quota is near exhaustion, stop new exports and ask the owner. Do not buy more storage or delete old checkpoints automatically.
9. Manual export is preferred for the initial zero-cost option. Do not create OAuth applications, long-lived tokens, automated sync services or application-host credentials in this milestone.

The folder layout is illustrative only; no folder or files have been created.

## 5. Candidate disposition

| Candidate | Suitability as secondary export copy | Suitability as B5 independent archive |
|---|---|---|
| Google Drive personal | **Potentially suitable**, subject to owner account/quota/settings check | **Not suitable** — mutable owner-controlled drive, finite version/trash behavior, no independent archive admin/WORM evidence |
| OneDrive Personal | **Potentially suitable**, subject to owner account/quota/settings check | **Not suitable** — finite/configuration-dependent version history, no demonstrated independent archive administration/WORM |
| Dropbox Basic | **Potentially suitable**, but 2 GB cap is restrictive | **Not suitable** — no demonstrated WORM or independent archive administration |

No candidate is selected. Google Drive has the largest published personal free quota among the three reviewed, but its 15 GB is shared with Gmail and Photos and is not confirmed as available to this owner.

## 6. Decision boundary

This assessment does not authorize:
- connecting to or inspecting the owner's Google/Microsoft/Dropbox accounts;
- choosing one provider for deployment;
- creating folders, OAuth applications, tokens or service identities;
- uploading, syncing or moving checkpoint files;
- sharing any folder or file;
- paying for additional storage;
- replacing the independent signed checkpoint archive design with a consumer drive.

A later owner decision is required before any account-specific inspection or upload. If selected, account security settings, MFA, recovery, remaining free quota, private sharing state and export/restore behavior must be verified first.

## 7. Final disposition

- P5.DO.3c.21 personal-drive comparison: **COMPLETE**.
- Consumer cloud drive role: **secondary owner-controlled export copy only**.
- B5 independent append-only archive: **NOT CLOSED**.
- Provider selection: **NOT APPROVED**.
- Account connection/upload/automation: **NOT AUTHORIZED**.
- Spending: **NOT AUTHORIZED**.
- Production readiness: **BLOCKED**.

## 8. P5.DO.3c.22 — owner account history clarification

The owner confirms that their existing personal Google Drive was used by MysticOS for ordinary application data during the project's early period, before GitHub was adopted. This confirms historical application use only; it does not establish that the Drive currently contains active application data, that it is a current backup, or that it contains XOSOMB checkpoints/trust material.

Preservation boundary: treat existing Drive contents as potentially valuable historical application data. Do not delete, rename, reorganize, overwrite, sync against, or repurpose existing folders/files for the XOSOMB export without a separate inventory and explicit owner approval. Keep any future XOSOMB export in a separately approved private location and use new sequence-specific names.

The Google Drive connector is unavailable in the current ChatGPT environment (`DISABLED_BY_ADMIN` / `NOT_AVAILABLE`), so account quota, contents, sharing permissions and active MysticOS integration cannot be inspected here. No account access or file operation occurred. The earlier owner approval to inspect was not executable through this unavailable connector; it does not authorize writes.

Current disposition: Google Drive is a historically used personal application-data location and only a *potential* secondary export destination. It is not verified as a current backup and is not an independent B5 archive.

## 9. P5.DO.3c.22 — repository evidence scan

A read-only GitHub `main` search was performed for `Google Drive`, `GoogleDrive`, `drive.google.com`, `googleapis.com/drive`, `google-auth-library`, `Google Workspace Connector` and `Drive API`. Results found only conceptual references in the legacy Plugin SDK (`Google Workspace Plugin` / `Drive`, `Calendar`, `Gmail`, `Documents`) and the architecture blueprint's generic Google Workspace integration layer. No exact `GoogleDrive`, `drive.google.com`, Drive API endpoint or `google-auth-library` match was returned. The Plugin SDK and architecture blueprint are capability/architecture documents, not proof of a deployed connector.

This is a bounded repository search, not a complete code/configuration audit. It does not inspect ignored local files, local environment variables, Google Cloud Console, OAuth grants, browser state, deployment secrets, runtime network traffic or the owner's Drive. Therefore the result is **no direct Drive integration evidence found in the searched GitHub `main` text**, not proof that MysticOS no longer accesses Drive. Historical application-data migration/completeness remains unknown.

Next verification must be a read-only Machine 1 local audit of tracked and untracked project files, package manifests/lockfiles, environment variable *names only* (never values), deployment configuration and runtime integration references. Do not print secrets or inspect the owner's Drive contents until a supported authorized read-only connector is available. Preserve all Drive data meanwhile.



## P5.DO.3c.23 — Google Drive secondary-copy boundary (2026-12-04)

The proposed secondary copy is a **new visible private folder** created separately by the owner, with a name and path distinct from historical MysticOS application-data folders. Existing historical folders and contents are protected from this work: no inspection, migration, reorganization, overwrite, deletion, sync or repurposing is authorized. Do not use the hidden `appDataFolder`.

Only manually exported, already verified signed checkpoint packages and non-secret public trust material may be copied. Use unique checkpoint/sequence-based filenames; never overwrite an existing object. Verify downloaded bytes against the local SHA-256 manifest and re-verify Ed25519 signatures, trusted-key status and sequence continuity after restore. Keep the local source copy. Check actual available account quota before any upload; stop before a quota overrun and do not upgrade or enable billing.

This is a design only. The ChatGPT Google Drive connector remains unavailable in this environment; no owner Drive quota, folders, contents or permissions were inspected. No folder was created and no file was uploaded. A consumer Drive folder is mutable secondary redundancy, not an independently administered WORM archive and does not close B5. Production readiness remains **BLOCKED**.
