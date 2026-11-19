import type { SharedNote } from "../domain/note";
import type { LocalNoteSyncMetadata, LocalOutboxRecord } from "./sharedNotesRepository";
import type { RemoteNoteSnapshot } from "./sharedNotesResyncRepository";

export interface AcknowledgedNoteBaseline {
  readonly serverVersion: number;
  readonly title: string;
  readonly content: string;
  readonly deletedAt: string | null;
}

export interface ReconciliationInput {
  readonly localNote: SharedNote | null;
  readonly association: LocalNoteSyncMetadata | null;
  readonly acknowledgedBaseline: AcknowledgedNoteBaseline | null;
  readonly outbox: readonly LocalOutboxRecord[];
  readonly remoteNote: RemoteNoteSnapshot | null;
  readonly unresolvedConflict: boolean;
  readonly completedSnapshot: boolean;
}

export type ReconciliationDecision =
  | { readonly kind: "LOCAL_ONLY" }
  | { readonly kind: "REMOTE_UNBOUND" }
  | { readonly kind: "NO_CHANGE" }
  | { readonly kind: "FAST_FORWARD"; readonly remote: RemoteNoteSnapshot }
  | { readonly kind: "LOCAL_PENDING"; readonly pendingOperationIds: readonly string[] }
  | { readonly kind: "CONFLICT_REQUIRED"; readonly reason: "UNRESOLVED_CONFLICT" | "ASSOCIATION_MISMATCH" | "MISSING_BASELINE" | "LOCAL_DIVERGED" | "REMOTE_VERSION_REGRESSION" | "EQUAL_VERSION_MISMATCH" | "REMOTE_TOMBSTONE_WITH_LOCAL_CHANGES" }
  | { readonly kind: "REMOTE_TOMBSTONE"; readonly remote: RemoteNoteSnapshot }
  | { readonly kind: "REMOTE_MISSING" };

/**
 * Pure reconciliation decision. It never mutates notes, Outbox, Inbox or conflict
 * records. Applying FAST_FORWARD is a separate transaction that must preserve images.
 */
export function planNoteReconciliation(input: ReconciliationInput): ReconciliationDecision {
  const { localNote, association, remoteNote, acknowledgedBaseline } = input;

  if (!association) return remoteNote ? { kind: "REMOTE_UNBOUND" } : { kind: "LOCAL_ONLY" };
  if (!localNote) {
    return remoteNote ? { kind: "CONFLICT_REQUIRED", reason: "ASSOCIATION_MISMATCH" }
      : input.completedSnapshot ? { kind: "REMOTE_MISSING" }
      : { kind: "LOCAL_PENDING", pendingOperationIds: [] };
  }
  if (
    association.noteId !== localNote.id ||
    association.remoteNoteId !== localNote.id ||
    (remoteNote !== null && remoteNote.workspaceId !== association.workspaceId) ||
    (remoteNote !== null && remoteNote.id !== association.remoteNoteId)
  ) return { kind: "CONFLICT_REQUIRED", reason: "ASSOCIATION_MISMATCH" };

  if (input.unresolvedConflict || association.unresolvedConflictId) {
    return { kind: "CONFLICT_REQUIRED", reason: "UNRESOLVED_CONFLICT" };
  }

  const pending = [...input.outbox]
    .filter(item => item.entityId === association.remoteNoteId && item.workspaceId === association.workspaceId)
    .sort((a, b) => a.localSequence - b.localSequence);
  if (pending.length > 0) {
    return { kind: "LOCAL_PENDING", pendingOperationIds: pending.map(item => item.operationId) };
  }

  if (!remoteNote) {
    return input.completedSnapshot ? { kind: "REMOTE_MISSING" }
      : { kind: "LOCAL_PENDING", pendingOperationIds: [] };
  }
  if (!acknowledgedBaseline || association.serverVersion === null) {
    return { kind: "CONFLICT_REQUIRED", reason: "MISSING_BASELINE" };
  }
  if (
    acknowledgedBaseline.serverVersion !== association.serverVersion ||
    !Number.isSafeInteger(acknowledgedBaseline.serverVersion) ||
    acknowledgedBaseline.serverVersion < 1
  ) return { kind: "CONFLICT_REQUIRED", reason: "MISSING_BASELINE" };

  const localMatchesBaseline =
    localNote.title === acknowledgedBaseline.title &&
    localNote.content === acknowledgedBaseline.content &&
    localNote.deletedAt === acknowledgedBaseline.deletedAt;
  if (remoteNote.version < acknowledgedBaseline.serverVersion) {
    return { kind: "CONFLICT_REQUIRED", reason: "REMOTE_VERSION_REGRESSION" };
  }
  if (remoteNote.version === acknowledgedBaseline.serverVersion) {
    const remoteMatchesBaseline =
      remoteNote.title === acknowledgedBaseline.title &&
      remoteNote.content === acknowledgedBaseline.content &&
      remoteNote.deletedAt === acknowledgedBaseline.deletedAt;
    return localMatchesBaseline && remoteMatchesBaseline
      ? { kind: "NO_CHANGE" }
      : { kind: "CONFLICT_REQUIRED", reason: "EQUAL_VERSION_MISMATCH" };
  }

  if (remoteNote.deletedAt !== null) {
    return localMatchesBaseline
      ? { kind: "REMOTE_TOMBSTONE", remote: remoteNote }
      : { kind: "CONFLICT_REQUIRED", reason: "REMOTE_TOMBSTONE_WITH_LOCAL_CHANGES" };
  }
  if (!localMatchesBaseline) {
    return { kind: "CONFLICT_REQUIRED", reason: "LOCAL_DIVERGED" };
  }
  return { kind: "FAST_FORWARD", remote: remoteNote };
}
