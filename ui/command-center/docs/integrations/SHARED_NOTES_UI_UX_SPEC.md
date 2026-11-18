# MysticOS — Đặc tả UX/UI Ghi Chú Chung

- Status: Phase 1 UX proposal; visual review required before implementation
- Date: 2026-11-18
- Branch: `main`
- Product name in Vietnamese UI: **Ghi Chú Chung**
- Scope: desktop-first, full-screen overlay for the two-machine Local-first Pilot
- Related: [Pilot Technical Specification](./SHARED_NOTES_PILOT_SPEC.md), [API and Data Contract](./SHARED_NOTES_API_CONTRACT.md), [E2EE Key Lifecycle and Threat Model](./SHARED_NOTES_E2EE_KEY_LIFECYCLE.md)

## 1. UX principles

1. Local-first clarity: users can create, edit, search, delete and restore local notes even when the Hub or the other machine is unavailable.
2. Never overstate synchronization: show **Đã đồng bộ** only after the Hub has acknowledged the operation durably.
3. Make security consequences explicit: no recovery secret exists; loss of all authorized device key stores means permanent data loss.
4. Keep administration understandable: both approved Pilot machines have equal administrator rights; either can approve/revoke devices and initiate key rotation.
5. Keep writing calm: the editor is the primary workspace, with restrained MysticOS visual effects and no distracting motion.
6. Vietnamese-first UI: use concise Vietnamese labels and messages. Technical identifiers may appear in a secondary details view for diagnostics.

## 2. Entry point and overlay behavior

- Provide one independent **Ghi Chú Chung** launcher control in the Temple shell.
- Lazy-load the feature when opened; do not place note domain or sync logic in the command surface.
- Open as a full-screen overlay above the existing MysticOS UI.
- Closing returns to the exact previous UI state; do not reset the underlying command surface, Council overlay or Reality Canvas state.
- The overlay surface owns pointer/keyboard interaction while open. Its outer shell must not unintentionally block or capture unrelated pointer events when closed.
- Escape closes only when no modal confirmation or active destructive flow requires resolution. Provide a visible close control and keyboard focus return to the launcher.

## 3. Main workspace layout

Desktop target: three functional regions within a single full-screen workspace.

### A. Navigation and note list
- Header: **Ghi Chú Chung**, workspace label and create-note action.
- Search field: searches local decrypted note titles/content only; never send plaintext search terms to the Hub.
- List rows: title, short content preview, local update time and a compact sync/conflict indicator.
- Filters: **Tất cả**, **Đang chờ đồng bộ**, **Có xung đột**, **Đã xóa**.
- Empty state: explain that notes are stored locally first and offer **Tạo ghi chú**.
- Deleted notes remain in a dedicated **Đã xóa** view with **Khôi phục**. Do not expose permanent purge in the Pilot.

### B. Note editor
- Plain-text editor; no rich text, embedded media or attachments in the Pilot.
- Title and content are encrypted together before entering the Outbox.
- Show a subtle local-save confirmation, for example **Đã lưu trên máy này**.
- Avoid blocking typing during local save or synchronization.
- On selecting another note with pending local edits, preserve the edit and finish the local transaction before switching.
- Keyboard focus order: title, body, note actions, then navigation controls.
- Destructive delete requires a clear confirmation and explains that the note moves to **Đã xóa** and can be restored.

### C. Sync and device status
- Persistent compact status region with:
  - Current machine label.
  - Connectivity state.
  - Last successful Hub acknowledgment time.
  - Pending operation count.
  - Current sync activity or error.
  - Device administration entry point.
- Expandable details may show cursor, operation ID and diagnostic error code; do not show keys, signatures, pairing secrets or plaintext payloads.

## 4. Synchronization status language

Use these exact user-facing states consistently:

| State | Vietnamese label | Meaning |
|---|---|---|
| Local saved | Đã lưu trên máy này | IndexedDB transaction committed locally |
| Pending | Chờ đồng bộ | Durable Outbox operation awaits Hub acknowledgment |
| Syncing | Đang đồng bộ | Sync request is currently in progress |
| Synced | Đã đồng bộ | Hub durably acknowledged the operation |
| Offline | Đang ngoại tuyến | Hub cannot currently be reached; local work remains available |
| Conflict | Cần xử lý xung đột | Server version differs from the operation base version |
| Device revoked | Thiết bị đã bị thu hồi | Hub denied the device; no further sync is allowed |
| Sync error | Đồng bộ gặp lỗi | Operation failed; show retry guidance without discarding it |

Rules:
- Internet connectivity alone must never change a note to **Đã đồng bộ**.
- If offline, explain that changes are safe on this machine and waiting to sync.
- A timeout keeps the operation pending; retry uses the same operation ID and exact persisted ciphertext.
- A revoked device remains locally readable only while its local key is available; clearly explain that it cannot sync.
- Conflict resolution must preserve both versions and offer the approved choices: keep Hub version, keep this device's version, or create a new merged note. Never silently overwrite.

## 5. Device management screen

Entry: **Thiết bị** from the sync status region.

Show:
- Workspace name and a short security summary.
- Each approved device's user-assigned label, device ID shortened for display, approval date, last sync time and state.
- Current machine marked **Thiết bị này**.
- Administrator role shown for both approved Pilot machines.
- Actions: **Phê duyệt thiết bị**, **Thu hồi thiết bị**, **Xoay vòng khóa**.
- Pending enrollment shows the public-key fingerprint (short fingerprint for visual comparison), device label and approval time window.
- Pairing code must be shown only in the pairing flow, never in logs or ordinary device lists.

Administration behavior:
- Either of the two approved administrators may approve or revoke devices and initiate key rotation.
- Approval must explicitly show the fingerprint of the public key being trusted. A pairing code alone is not sufficient.
- There is no two-person approval quorum. Display a warning that compromise of either administrator may allow unauthorized device enrollment or revocation of the other machine.
- The Pilot supports the two approved machines. Do not silently allow a third device; show **Chưa hỗ trợ thiết bị thứ ba trong Pilot** until a separate policy is approved.
- Revocation confirmation must identify the target device and explain that revocation blocks future Hub access but cannot erase content already downloaded by that device.

## 6. No-recovery disclosure

There is no Recovery Secret, recovery envelope or Hub key escrow.

Required UX:
- Before creating/initializing the workspace, display a prominent but calm disclosure:
  - **Ghi Chú Chung không có khóa khôi phục.**
  - If all approved devices and their local key stores are lost or destroyed, encrypted notes cannot be recovered.
  - A backup containing ciphertext alone cannot restore readable notes.
- Require explicit acknowledgment before workspace initialization; do not pre-check the acknowledgment.
- Repeat a concise warning before destructive browser-profile removal, local database reset or other action that may destroy the last remaining key store.
- The warning must identify whether another approved device is known to hold the workspace key. Do not imply that a backup is sufficient.
- No hidden support override or administrator reset path may bypass this policy.

Suggested acknowledgment text:
> Tôi hiểu rằng Ghi Chú Chung không có khóa khôi phục. Nếu mất tất cả thiết bị được cấp quyền và khóa lưu trên các thiết bị đó, tôi sẽ mất vĩnh viễn khả năng đọc dữ liệu đã mã hóa.

## 7. Lost-device and mandatory full re-encryption flow

Entry: **Thu hồi thiết bị** followed by **Xoay vòng khóa** (or a guided combined flow).

1. Administrator selects the lost/compromised device and confirms revocation.
2. Hub revokes the device immediately; it cannot obtain new challenges or Push/Pull.
3. Surviving administrator generates a new random DEK and increments the key epoch.
4. New key envelopes are delivered only to the surviving approved administrator and any replacement device separately approved under policy.
5. The application enters **Đang mã hóa lại dữ liệu**. All active notes and retained versions in scope are re-encrypted with fresh nonces.
6. Show progress as verified counts (for example, processed/total), not a fabricated percentage when total work is unknown.
7. Migration is resumable after app close, browser restart or temporary offline state. Keep old key material until the migration and integrity checks are complete.
8. Verify that every in-scope note can be decrypted with the new epoch and that the encrypted backup is valid.
9. Only after verification, retire old key envelopes and old epoch material according to the retention policy.
10. Show **Đã hoàn tất xoay vòng khóa** with a summary of migrated notes and any exceptions.

Important warning shown before confirmation:
- Rotation protects the current Hub dataset after the migration completes.
- It cannot erase plaintext, old keys or ciphertext already copied by the lost device.
- If the surviving administrator loses its key store before migration/replacement enrollment is complete, data may become permanently unrecoverable.

Never delete old keys before all retained data in scope has been verified under the new epoch. A partial migration must remain visibly incomplete and must not claim success.

## 8. Conflict, deletion and restoration

- Conflict screen displays **Phiên bản trên Hub** and **Phiên bản trên máy này** separately.
- Do not show plaintext to the Hub; both versions are decrypted locally for the user.
- Resolution choices create a new explicit operation and preserve source versions as required by the data contract.
- Delete is a soft delete with a tombstone; restore creates a RESTORE operation.
- Deleted notes remain searchable only within the deleted view and remain excluded from the default list.
- No physical purge or retention expiry is included in the Pilot.

## 9. Visual language and motion

- Reuse existing MysticOS theme tokens, typography and surface conventions after inspecting the actual mounted Temple shell.
- Use restrained translucent/glass surfaces, fine borders, controlled depth and low-intensity ambient highlights.
- Keep the note editor high-contrast and visually quiet; decorative treatment must not reduce text readability.
- Primary overlay transitions: fade plus subtle scale/translate, approximately 140–220 ms.
- Note selection and status transitions are brief and subtle.
- No continuous ambient motion while writing; no per-keystroke animation.
- Sync progress must be calm and readable; conflict and revoked-device states use both text and iconography, never color/motion alone.
- Respect `prefers-reduced-motion`; reduced-motion mode removes nonessential transforms and uses immediate or opacity-only state changes.
- Prefer opacity and transform; avoid layout animation.

## 10. Responsive behavior

- Desktop: three-region layout.
- Medium/narrow viewport: collapse note list into a drawer or dedicated list view; keep the editor as the primary view.
- Device management and conflict resolution use focused subviews or dialogs, never tiny side-by-side panels.
- Preserve all critical status text and actions at zoom and larger system font sizes.
- Do not assume touch-only or hover-only interaction; all actions must work with keyboard and pointer.

## 11. Accessibility and focus

- Visible focus indicators and logical keyboard navigation.
- Escape behavior must respect modal/destructive-flow state.
- Announce local save, sync completion, conflict and device revocation through accessible status/live regions.
- Never communicate critical security state by color alone.
- Maintain sufficient contrast for editor text and status labels.
- Respect reduced-motion settings.
- Return focus to the launcher when overlay closes.

## 12. Empty, loading and failure states

Design explicit states for:
- Initial local database creation.
- No notes yet.
- No search results.
- Hub unavailable / offline.
- Pending Outbox retry.
- Pull pagination in progress.
- Conflict awaiting user choice.
- Device pairing pending or expired.
- Device revoked.
- Full key rotation in progress, paused or failed.
- Encrypted backup verification failed.
- Unsupported schema or crypto version.

Failure states must preserve local notes and pending Outbox operations. Never clear local data automatically to recover from a sync or migration error.

## 13. Pilot scope exclusions

- No rich text, attachments, images, voice, AI summaries or real-time co-editing.
- No third device until policy review.
- No permanent delete/purge.
- No cross-feature imports from Excel Center, Knowledge, Council Work, Founder Auth or Zalo Auth.
- No real data until E2EE implementation, independent security review and separate explicit approval are complete.

## 14. UX review checklist before implementation

- [ ] Launcher and full-screen overlay placement approved against the current Temple shell.
- [ ] Three-region desktop layout and narrow-screen behavior approved.
- [ ] Vietnamese labels and sync state semantics approved.
- [ ] No-recovery warning and acknowledgment approved.
- [ ] Two-administrator risk disclosure approved.
- [ ] Pairing fingerprint and revocation confirmations approved.
- [ ] Full re-encryption progress, pause/resume and failure behavior approved.
- [ ] Conflict, soft-delete and restore flows approved.
- [ ] Keyboard, screen-reader, contrast and reduced-motion behavior reviewed.
- [ ] Visual design uses existing MysticOS tokens; no unreviewed global CSS or shell changes.

This document is a UX proposal. It does not authorize source-code changes, Hub infrastructure creation, deployment or real-data synchronization.


## 15. Metadata visibility notice

The owner accepts that the Sync Hub can observe operational metadata required for synchronization: workspace/device/note/operation identifiers, ciphertext sizes, server versions, timestamps, operation types and sync frequency. The UI should expose a concise **Quyền riêng tư và dữ liệu đồng bộ** explanation in workspace/device settings so users understand this boundary. It must state that note titles and contents are encrypted client-side and are not available as plaintext to the Hub. Do not imply that E2EE hides usage patterns or all metadata.


## 16. Structural wireframes

Added [SHARED_NOTES_WIREFRAMES.md](./SHARED_NOTES_WIREFRAMES.md) with text wireframes for the desktop workspace, Temple launcher relationship, device administration, public-key fingerprint approval, no-recovery acknowledgment, full key rotation, conflict resolution and responsive behavior. These are structural proposals, not pixel-perfect approvals. Launcher anchor, breakpoints, visual palette and runtime layering remain subject to visual review on the actual Temple application.


## 11. Runtime screenshot review — launcher placement

A runtime screenshot supplied by the owner was reviewed on 2026-11-18.

Observed composition:
- The upper-right area already contains **System Memory**, **Excel Center** and **Evidence** controls; do not add another launcher to this cluster.
- The left side contains the **Living Command Surface** heading and observation content; keep this area unobstructed.
- The central MysticOS orb and scene interaction area must remain clear.
- The lower-right corner contains the existing **Activate** control.
- The lower-left region is the clearest available counterpart and is selected as the proposed launcher zone.

Placement decision:
- Place the independent **Ghi Chú Chung** launcher as a compact pill in the lower-left corner, visually balancing the **Activate** control in the lower-right.
- Use a restrained translucent/glass surface, subtle border and legible label.
- Keep pointer interaction limited to the launcher hitbox. Do not change pointer behavior on the outer Temple shell.
- When opened, the feature remains a full-screen overlay; closing it must restore interaction with the unchanged MysticOS scene.

Still requires runtime verification on both target machines:
- Exact pixel offsets, dimensions, safe-area behavior and z-index.
- Responsive behavior at each machine's actual viewport and browser zoom.
- Focus return, keyboard interaction and hit testing around the overlay.
- Contrast and performance on the lower-capability machine.

This is a placement decision based on the supplied screenshot, not approval to implement source code or infrastructure.


## 12. Machine 2 visual parity note

The owner reports that the Temple interface on Machine 2 looks the same as the supplied screenshot. Treat the screenshot as the shared composition reference for both Pilot machines. Do not infer identical viewport dimensions or browser zoom from visual parity; confirm those runtime measurements on both devices before finalizing responsive rules and pixel offsets.
