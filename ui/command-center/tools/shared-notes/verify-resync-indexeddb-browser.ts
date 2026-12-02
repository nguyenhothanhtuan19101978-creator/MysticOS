import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium } from "playwright";
import { createServer } from "vite";

const host = "127.0.0.1";

async function main(): Promise<void> {
  const databaseName = `mysticos-shared-notes-resync-${randomUUID()}`;
  const server = await createServer({
    configFile: false,
    root: process.cwd(),
    server: { host, port: 0, strictPort: false, hmr: false },
    appType: "mpa"
  });
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
  let testPage: import("playwright").Page | undefined;

  try {
    await server.listen();
    const address = server.httpServer?.address();
    if (!address || typeof address === "string") throw new Error("Vite did not expose an ephemeral HTTP port.");

    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    testPage = page;
    // tsx/esbuild may preserve inferred function names in the serialized
    // page.evaluate callback by emitting a __name(...) wrapper. Playwright
    // evaluates that callback in the page realm, so provide the identity
    // helper expected by that transformed source.
    await page.addInitScript("globalThis.__name = (fn) => fn;");
    await page.goto(`http://${host}:${address.port}/`, { waitUntil: "domcontentloaded" });
    const result = await page.evaluate(async ({ databaseName }) => {
      const [{ SharedNotesRepository }, { SharedNotesResyncRepository }, { SharedNotesInboxRepository }, { SharedNotesConflictRepository }, { SharedNotesPushAckRepository }, { SharedNotesDeviceKeyRepository }, { SharedNotesHubTrustStateRepository }, { SharedNotesEnrollmentRequestRepository }, enrollmentReceipt, hubTrustAnchor, hubTrustAnchorRotation, { SharedNotesEnrollmentCoordinator }] = await Promise.all([
        import("/src/features/shared-notes/local/sharedNotesRepository.ts"),
        import("/src/features/shared-notes/local/sharedNotesResyncRepository.ts"),
        import("/src/features/shared-notes/local/sharedNotesInboxRepository.ts"),
        import("/src/features/shared-notes/local/sharedNotesConflictRepository.ts"),
        import("/src/features/shared-notes/local/sharedNotesPushAckRepository.ts"),
        import("/src/features/shared-notes/local/sharedNotesDeviceKeyRepository.ts"),
        import("/src/features/shared-notes/local/sharedNotesHubTrustStateRepository.ts"),
        import("/src/features/shared-notes/local/sharedNotesEnrollmentRequestRepository.ts"),
        import("/src/features/shared-notes/sync/security/enrollmentReceipt.ts"),
        import("/src/features/shared-notes/sync/security/hubTrustAnchor.ts"),
        import("/src/features/shared-notes/sync/security/hubTrustAnchorRotation.ts"),
        import("/src/features/shared-notes/sync/security/enrollmentCoordinator.ts")
      ]);
      const localNoteId = "223e4567-e89b-42d3-a456-426614174020";
      const imageBlob = new Blob(["synthetic-image-bytes"], { type: "image/png" });
      const legacyNote = {
        id: localNoteId,
        title: "Legacy local note",
        content: "Must survive the v2 to v5 upgrade.",
        images: [{
          id: "image-legacy-1",
          name: "local.png",
          type: "image/png",
          size: imageBlob.size,
          blob: imageBlob,
          createdAt: "2026-11-19T05:00:00.000Z"
        }],
        createdAt: "2026-11-19T04:00:00.000Z",
        updatedAt: "2026-11-19T05:00:00.000Z",
        deletedAt: null
      };

      const legacyDb = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(databaseName, 2);
        request.onupgradeneeded = () => request.result.createObjectStore("notes", { keyPath: "id" });
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      await new Promise<void>((resolve, reject) => {
        const transaction = legacyDb.transaction("notes", "readwrite");
        transaction.objectStore("notes").put(legacyNote);
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error);
        transaction.onerror = () => reject(transaction.error);
      });
      legacyDb.close();

      const localRepository = new SharedNotesRepository({ databaseName, indexedDBFactory: indexedDB });
      const legacyAssociationBefore = await localRepository.getNoteSyncMetadata(localNoteId);
      const legacyOutboxBefore = await localRepository.listOutbox(localNoteId);
      if (legacyAssociationBefore !== null || legacyOutboxBefore.length !== 0) {
        throw new Error("A migrated legacy note was implicitly associated or queued.");
      }

      const linkedNote = await localRepository.create();
      await localRepository.associateWithWorkspace(linkedNote.id, "123e4567-e89b-42d3-a456-426614174010");
      const linkedMetadata = await localRepository.getNoteSyncMetadata(linkedNote.id);
      const createOutbox = await localRepository.listOutbox(linkedNote.id);
      if (!linkedMetadata || linkedMetadata.serverVersion !== null ||
          linkedMetadata.workspaceId !== "123e4567-e89b-42d3-a456-426614174010" ||
          createOutbox.length !== 1 || createOutbox[0].operation !== "CREATE" ||
          createOutbox[0].baseVersion !== null || createOutbox[0].localSequence !== 1 ||
          createOutbox[0].payload.kind !== "CREATE" ||
          Object.keys(createOutbox[0].payload.note).some(key => key === "images")) {
        throw new Error("Explicit association did not atomically create a text-only CREATE draft.");
      }
      const duplicateAssociationRejected = await localRepository.associateWithWorkspace(
        linkedNote.id,
        "123e4567-e89b-42d3-a456-426614174010"
      ).then(() => false, () => true);
      if (!duplicateAssociationRejected) throw new Error("A note was associated more than once.");

      const dbForMutationRollback = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(databaseName);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      await new Promise<void>((resolve, reject) => {
        const transaction = dbForMutationRollback.transaction("syncOutbox", "readwrite");
        transaction.objectStore("syncOutbox").put({
          operationId: "seeded-update-collision",
          entityId: linkedNote.id,
          localSequence: 2,
          workspaceId: "123e4567-e89b-42d3-a456-426614174010",
          state: "pending"
        });
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error);
        transaction.onerror = () => reject(transaction.error);
      });
      dbForMutationRollback.close();
      const mutationRollbackVerified = await localRepository.update(
        linkedNote.id,
        { title: "Must roll back", content: "Must not persist" }
      ).then(() => false, () => true);
      const afterFailedMutation = (await localRepository.list()).find(note => note.id === linkedNote.id);
      const metadataAfterFailedMutation = await localRepository.getNoteSyncMetadata(linkedNote.id);
      if (!mutationRollbackVerified || !afterFailedMutation ||
          afterFailedMutation.title !== linkedNote.title || afterFailedMutation.content !== linkedNote.content ||
          metadataAfterFailedMutation?.nextLocalSequence !== 2 ||
          (await localRepository.listOutbox(linkedNote.id)).length !== 2) {
        throw new Error("A failed Outbox append did not roll back the local note mutation and sequence metadata. " +
          JSON.stringify({
            mutationRejected: mutationRollbackVerified,
            titleRestored: afterFailedMutation?.title === linkedNote.title,
            contentRestored: afterFailedMutation?.content === linkedNote.content,
            nextLocalSequence: metadataAfterFailedMutation?.nextLocalSequence,
            outboxCountIncludingSeededCollision: (await localRepository.listOutbox(linkedNote.id)).length,
          }));
      }
      const dbForCollisionCleanup = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(databaseName);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      await new Promise<void>((resolve, reject) => {
        const transaction = dbForCollisionCleanup.transaction("syncOutbox", "readwrite");
        transaction.objectStore("syncOutbox").delete("seeded-update-collision");
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error);
        transaction.onerror = () => reject(transaction.error);
      });
      dbForCollisionCleanup.close();

      await localRepository.update(linkedNote.id, { title: "Linked title", content: "Linked content" });
      await localRepository.setDeleted(linkedNote.id, true);
      await localRepository.setDeleted(linkedNote.id, false);
      const queuedMutations = await localRepository.listOutbox(linkedNote.id);
      if (queuedMutations.length !== 4 ||
          queuedMutations.map(item => item.operation).join(",") !== "CREATE,UPDATE,DELETE,RESTORE" ||
          queuedMutations.map(item => item.localSequence).join(",") !== "1,2,3,4" ||
          queuedMutations.map(item => item.baseVersion).join(",") !== ",1,2,3" ||
          new Set(queuedMutations.map(item => item.operationId)).size !== 4) {
        throw new Error("Associated note mutations were not queued in sequence with expected base versions.");
      }
      const imageFile = new File(["local-image"], "local.png", { type: "image/png" });
      await localRepository.addImages(linkedNote.id, [imageFile]);
      await localRepository.removeImage(linkedNote.id, (await localRepository.list()).find(note => note.id === linkedNote.id)!.images[0].id);
      if ((await localRepository.listOutbox(linkedNote.id)).length !== 4) {
        throw new Error("Local-only image changes unexpectedly created Outbox operations.");
      }

      const rollbackNote = await localRepository.create();
      const dbForRollback = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(databaseName);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      await new Promise<void>((resolve, reject) => {
        const transaction = dbForRollback.transaction("syncOutbox", "readwrite");
        transaction.objectStore("syncOutbox").put({
          operationId: "seeded-outbox-collision",
          entityId: rollbackNote.id,
          localSequence: 1,
          workspaceId: "123e4567-e89b-42d3-a456-426614174010",
          state: "pending"
        });
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error);
        transaction.onerror = () => reject(transaction.error);
      });
      dbForRollback.close();
      const associationRollbackVerified = await localRepository.associateWithWorkspace(
        rollbackNote.id,
        "123e4567-e89b-42d3-a456-426614174010"
      ).then(() => false, () => true);
      if (!associationRollbackVerified || await localRepository.getNoteSyncMetadata(rollbackNote.id) !== null) {
        throw new Error("A failed Outbox insert did not roll back the note association metadata.");
      }

      const resyncRepository = new SharedNotesResyncRepository({ databaseName, indexedDBFactory: indexedDB });
      try {
        const upgradedNotes = await localRepository.list();
        const upgradedLegacyNote = upgradedNotes.find(note => note.id === localNoteId);
        if (!upgradedLegacyNote || upgradedNotes.length !== 3) {
          throw new Error("The v2 local note or newly created local notes were not preserved after upgrading to v5.");
        }
        if (upgradedLegacyNote.images.length !== 1 ||
            !(upgradedLegacyNote.images[0].blob instanceof Blob) ||
            upgradedLegacyNote.images[0].blob.size !== imageBlob.size) {
          throw new Error("The v2 local image Blob was not preserved after upgrading to v5.");
        }

        const requestId = "323e4567-e89b-42d3-a456-426614174030";
        const persistedRequestId = await resyncRepository.prepareRequest(requestId);
        if (persistedRequestId !== requestId || await resyncRepository.getPendingRequestId() !== requestId) {
          throw new Error("The idempotent resync request ID was not persisted.");
        }

        const workspaceId = "123e4567-e89b-42d3-a456-426614174010";
        const deviceId = "123e4567-e89b-42d3-a456-426614174000";
        const start = {
          schemaVersion: 1 as const,
          snapshotId: "snapshot-browser-1",
          snapshotSequence: 42,
          itemCount: 2,
          pageCursor: "page-cursor-1",
          resumePullCursor: "pull-cursor-42"
        };
        await resyncRepository.beginSnapshot(requestId, start);
        if (await resyncRepository.getPendingRequestId() !== null) {
          throw new Error("The pending request ID was not cleared after persisting the Hub session.");
        }

        const firstNote = {
          id: "423e4567-e89b-42d3-a456-426614174040",
          workspaceId,
          title: "Remote one",
          content: "First staged page.",
          version: 1,
          createdAt: "2026-11-19T05:10:00.000Z",
          updatedAt: "2026-11-19T05:10:00.000Z",
          deletedAt: null,
          lastModifiedByDeviceId: deviceId
        };
        const secondNote = {
          id: "523e4567-e89b-42d3-a456-426614174050",
          workspaceId,
          title: "Remote two",
          content: "Second staged page.",
          version: 2,
          createdAt: "2026-11-19T05:11:00.000Z",
          updatedAt: "2026-11-19T05:12:00.000Z",
          deletedAt: "2026-11-19T05:13:00.000Z",
          lastModifiedByDeviceId: deviceId
        };
        const firstPage = {
          schemaVersion: 1 as const,
          snapshotId: start.snapshotId,
          snapshotSequence: start.snapshotSequence,
          items: [firstNote],
          nextCursor: "page-cursor-2",
          hasMore: true,
          itemCount: 2,
          resumePullCursor: start.resumePullCursor,
          limit: 1
        };
        await resyncRepository.stagePage(workspaceId, start.pageCursor, firstPage);
        await resyncRepository.stagePage(workspaceId, start.pageCursor, firstPage);
        let incompleteActivationRejected = false;
        try {
          await resyncRepository.activateSnapshot(start.snapshotId, workspaceId);
        } catch {
          incompleteActivationRejected = true;
        }
        if (!incompleteActivationRejected || await resyncRepository.getActiveSnapshot() !== null) {
          throw new Error("An incomplete snapshot was activated.");
        }

        const changedRetryRejected = await resyncRepository.stagePage(
          workspaceId,
          start.pageCursor,
          { ...firstPage, items: [{ ...firstNote, content: "Changed retry" }] }
        ).then(() => false, () => true);
        if (!changedRetryRejected) throw new Error("A changed replay of a committed page was not rejected.");

        await resyncRepository.stagePage(workspaceId, "page-cursor-2", {
          ...firstPage,
          items: [secondNote],
          nextCursor: "page-cursor-final",
          hasMore: false
        });
        await resyncRepository.activateSnapshot(start.snapshotId, workspaceId);
        const active = await resyncRepository.getActiveSnapshot();
        if (!active || active.snapshotId !== start.snapshotId ||
            active.snapshotSequence !== 42 || active.pullCursor !== "pull-cursor-42") {
          throw new Error("The active snapshot pointer and Pull watermark were not committed together.");
        }

        const afterActivation = await localRepository.list();
        const localAfterActivation = afterActivation.find(note => note.id === localNoteId);
        if (!localAfterActivation || localAfterActivation.images.length !== 1 ||
            localAfterActivation.images[0].blob.size !== imageBlob.size) {
          throw new Error("Activating the remote snapshot changed local notes or image Blobs.");
        }

        const inboxRepository = new SharedNotesInboxRepository({ databaseName, indexedDBFactory: indexedDB });
        try {
          const preservedRemoteTombstone = await inboxRepository.getRemoteNote(start.snapshotId, secondNote.id);
          if (!preservedRemoteTombstone || preservedRemoteTombstone.deletedAt === null) {
            throw new Error("The remote snapshot tombstone was not retained in the remote projection.");
          }
          const pullRequestCursor = "pull-cursor-42";
          const pullNextCursor = "pull-cursor-000000000043";
          const updatedRemoteNote = {
            ...firstNote,
            title: "Remote update after snapshot",
            content: "Applied to remote projection only.",
            version: 2,
            updatedAt: "2026-11-19T05:20:00.000Z"
          };
          const pullPage = {
            schemaVersion: 1 as const,
            changes: [{
              cursor: "pull-change-cursor-000000000043",
              changeId: "change-browser-43",
              operationId: "operation-browser-43",
              workspaceId,
              entityType: "note" as const,
              entityId: firstNote.id,
              operation: "UPDATE" as const,
              serverVersion: 2,
              changedAt: "2026-11-19T05:20:00.000Z",
              snapshot: updatedRemoteNote
            }],
            nextCursor: pullNextCursor,
            hasMore: false,
            limit: 100
          };
          const applied = await inboxRepository.applyPullPage(workspaceId, pullRequestCursor, pullPage);
          if (applied.replayed || applied.appliedChanges !== 1 || applied.nextCursor !== pullNextCursor) {
            throw new Error("The first Pull page was not applied to the remote projection.");
          }
          const remoteAfterPull = await inboxRepository.getRemoteNote(start.snapshotId, firstNote.id);
          if (!remoteAfterPull || remoteAfterPull.version !== 2 ||
              remoteAfterPull.title !== updatedRemoteNote.title) {
            throw new Error("The remote projection did not expose the newer Pull snapshot.");
          }

          const replay = await inboxRepository.applyPullPage(workspaceId, pullRequestCursor, pullPage);
          if (!replay.replayed || replay.appliedChanges !== 0) {
            throw new Error("An identical Pull page replay was not idempotent.");
          }
          const changedRetryRejected = await inboxRepository.applyPullPage(
            workspaceId,
            pullRequestCursor,
            { ...pullPage, changes: [{ ...pullPage.changes[0]!, snapshot: { ...updatedRemoteNote, content: "tampered retry" } }] }
          ).then(() => false, () => true);
          if (!changedRetryRejected) throw new Error("A changed Pull page retry was not rejected.");

          const stalePageRejected = await inboxRepository.applyPullPage(
            workspaceId,
            pullNextCursor,
            {
              ...pullPage,
              nextCursor: "pull-cursor-000000000044",
              changes: [{
                ...pullPage.changes[0]!,
                cursor: "pull-change-cursor-000000000044",
                changeId: "change-browser-44",
                operationId: "operation-browser-44",
                serverVersion: 1,
                snapshot: firstNote
              }]
            }
          ).then(() => false, () => true);
          if (!stalePageRejected) throw new Error("A stale remote version was accepted.");
          const emptyPageCursorAdvanceRejected = await inboxRepository.applyPullPage(
            workspaceId,
            pullNextCursor,
            {
              schemaVersion: 1,
              changes: [],
              nextCursor: "pull-cursor-empty-page-000000000045",
              hasMore: false,
              limit: 100
            }
          ).then(() => false, () => true);
          if (!emptyPageCursorAdvanceRejected) throw new Error("An empty Pull page advanced the cursor.");
          const activeAfterPull = await resyncRepository.getActiveSnapshot();
          if (!activeAfterPull || activeAfterPull.pullCursor !== pullNextCursor) {
            throw new Error("The Pull cursor advanced despite a rejected stale page.");
          }
          const localAfterPull = await localRepository.list();
          const preservedLocalAfterPull = localAfterPull.find(note => note.id === localNoteId);
          if (!preservedLocalAfterPull || preservedLocalAfterPull.title !== legacyNote.title ||
              preservedLocalAfterPull.images.length !== 1 ||
              preservedLocalAfterPull.images[0].blob.size !== imageBlob.size) {
            throw new Error("Inbox application overwrote a local-only note or its image Blob.");
          }
        } finally {
          inboxRepository.close();
        }

        // Simulate a tab/process restart after a committed page, then resume from durable state.
        const interruptedStart = {
          schemaVersion: 1 as const,
          snapshotId: "snapshot-browser-interrupted",
          snapshotSequence: 43,
          itemCount: 2,
          pageCursor: "resume-page-1",
          resumePullCursor: "pull-cursor-43"
        };
        await resyncRepository.beginSnapshot(
          "623e4567-e89b-42d3-a456-426614174060",
          interruptedStart
        );
        const interruptedFirstPage = {
          ...firstPage,
          snapshotId: interruptedStart.snapshotId,
          snapshotSequence: interruptedStart.snapshotSequence,
          nextCursor: "resume-page-2",
          resumePullCursor: interruptedStart.resumePullCursor
        };
        await resyncRepository.stagePage(
          workspaceId,
          interruptedStart.pageCursor,
          interruptedFirstPage
        );
        resyncRepository.close();

        const restartedRepository = new SharedNotesResyncRepository({
          databaseName,
          indexedDBFactory: indexedDB
        });
        try {
          const resumeState = await restartedRepository.getResumeState(interruptedStart.snapshotId);
          if (!resumeState || resumeState.status !== "downloading" ||
              resumeState.pageCursor !== "resume-page-2" ||
              resumeState.receivedCount !== 1 || resumeState.itemCount !== 2) {
            throw new Error("A restarted repository could not recover the durable next-page cursor.");
          }
          // Replaying the last committed page after restart must remain a no-op.
          await restartedRepository.stagePage(
            workspaceId,
            interruptedStart.pageCursor,
            interruptedFirstPage
          );
          await restartedRepository.stagePage(workspaceId, "resume-page-2", {
            ...interruptedFirstPage,
            items: [secondNote],
            nextCursor: "resume-page-final",
            hasMore: false
          });
          await restartedRepository.activateSnapshot(interruptedStart.snapshotId, workspaceId);
          const resumedActive = await restartedRepository.getActiveSnapshot();
          if (!resumedActive || resumedActive.snapshotId !== interruptedStart.snapshotId ||
              resumedActive.pullCursor !== interruptedStart.resumePullCursor) {
            throw new Error("The interrupted snapshot did not resume and activate correctly.");
          }

          const abandonedStart = {
            schemaVersion: 1 as const,
            snapshotId: "snapshot-browser-abandoned",
            snapshotSequence: 44,
            itemCount: 1,
            pageCursor: "abandoned-page-1",
            resumePullCursor: "pull-cursor-44"
          };
          await restartedRepository.beginSnapshot(
            "723e4567-e89b-42d3-a456-426614174070",
            abandonedStart
          );
          await restartedRepository.abandonSnapshot(abandonedStart.snapshotId);
          const abandonedState = await restartedRepository.getResumeState(abandonedStart.snapshotId);
          if (abandonedState?.status !== "abandoned") {
            throw new Error("The abandoned snapshot state was not persisted.");
          }
          const abandonedPageRejected = await restartedRepository.stagePage(
            workspaceId,
            abandonedStart.pageCursor,
            {
              schemaVersion: 1,
              snapshotId: abandonedStart.snapshotId,
              snapshotSequence: abandonedStart.snapshotSequence,
              items: [firstNote],
              nextCursor: "abandoned-page-final",
              hasMore: false,
              itemCount: 1,
              resumePullCursor: abandonedStart.resumePullCursor,
              limit: 1
            }
          ).then(() => false, () => true);
          const abandonedActivationRejected = await restartedRepository.activateSnapshot(
            abandonedStart.snapshotId,
            workspaceId
          ).then(() => false, () => true);
          if (!abandonedPageRejected || !abandonedActivationRejected) {
            throw new Error("An abandoned snapshot accepted new data or activation.");
          }
        } finally {
          restartedRepository.close();
        }

        // Conflict persistence and explicit resolution: preserve local image Blobs and supersede old drafts without mutating them.
        const conflictRepository = new SharedNotesConflictRepository({ databaseName, indexedDBFactory: indexedDB });
        await localRepository.addImages(linkedNote.id, [new File(["conflict-image"], "conflict.png", { type: "image/png" })]);
        const conflictNote = (await localRepository.list()).find(note => note.id === linkedNote.id);
        const conflictAssociation = await localRepository.getNoteSyncMetadata(linkedNote.id);
        if (!conflictNote || !conflictAssociation) throw new Error("Conflict test note association is missing.");
        const conflictRemote = {
          id: linkedNote.id,
          workspaceId: conflictAssociation.workspaceId,
          title: "Remote conflict candidate",
          content: "Remote candidate body",
          version: 3,
          createdAt: linkedNote.createdAt,
          updatedAt: "2026-11-19T06:00:00.000Z",
          deletedAt: null,
          lastModifiedByDeviceId: "synthetic-device"
        };
        const conflictInput = {
          workspaceId: conflictAssociation.workspaceId,
          localNote: conflictNote,
          association: conflictAssociation,
          remoteCandidate: conflictRemote,
          reason: "LOCAL_DIVERGED" as const,
          blockingOperationIds: (await localRepository.listOutbox(linkedNote.id)).map(item => item.operationId)
        };
        const firstConflict = await conflictRepository.createConflict(conflictInput);
        const replayedConflict = await conflictRepository.createConflict(conflictInput);
        if (firstConflict.replayed || !replayedConflict.replayed ||
            replayedConflict.conflict.conflictId !== firstConflict.conflict.conflictId ||
            firstConflict.conflict.localCandidate.title !== conflictNote.title ||
            firstConflict.conflict.remoteCandidate.title !== conflictRemote.title ||
            "images" in firstConflict.conflict.localCandidate) {
          throw new Error("Conflict candidates were not persisted separately or identical retry was not idempotent.");
        }
        const changedConflictRejected = await conflictRepository.createConflict({
          ...conflictInput,
          remoteCandidate: { ...conflictRemote, title: "Changed candidate must not overwrite" }
        }).then(() => false, () => true);
        const markedMetadata = await localRepository.getNoteSyncMetadata(linkedNote.id);
        const listedConflicts = await conflictRepository.listUnresolved(conflictAssociation.workspaceId);
        if (!changedConflictRejected ||
            markedMetadata?.unresolvedConflictId !== firstConflict.conflict.conflictId ||
            await conflictRepository.getUnresolved(conflictAssociation.workspaceId, linkedNote.id) === null ||
            !listedConflicts.some(item => item.conflictId === firstConflict.conflict.conflictId)) {
          throw new Error("Unresolved conflict marker, immutable evidence or workspace listing is inconsistent.");
        }
        const unresolvedTextEditRejected = await localRepository.update(linkedNote.id, {
          title: "Must remain blocked", content: "Conflict is unresolved"
        }).then(() => false, () => true);
        if (!unresolvedTextEditRejected || (await localRepository.list()).find(note => note.id === linkedNote.id)?.title !== conflictNote.title ||
            (await localRepository.listSendableOutbox(linkedNote.id)).length !== 0) {
          throw new Error("An unresolved conflict did not block local text mutation and future-send eligibility.");
        }
        const localResolution = await conflictRepository.resolveConflict({
          conflictId: firstConflict.conflict.conflictId,
          choice: "KEEP_LOCAL"
        });
        const localResolvedMetadata = await localRepository.getNoteSyncMetadata(linkedNote.id);
        const localResolvedRawOutbox = await localRepository.listOutbox(linkedNote.id);
        const localResolvedSendable = await localRepository.listSendableOutbox(linkedNote.id);
        if (localResolution.conflict.state !== "resolved" ||
            localResolution.conflict.resolution?.choice !== "KEEP_LOCAL" ||
            localResolution.generatedOperations.length !== 1 ||
            localResolution.generatedOperations[0].operation !== "UPDATE" ||
            localResolution.generatedOperations[0].baseVersion !== conflictRemote.version ||
            localResolution.generatedOperations[0].localSequence !== 5 ||
            localResolution.note.title !== conflictNote.title ||
            localResolution.note.images.length !== 1 ||
            localResolvedMetadata?.unresolvedConflictId !== null ||
            localResolvedMetadata.serverVersion !== conflictRemote.version ||
            localResolvedRawOutbox.length !== 5 || localResolvedSendable.length !== 1 ||
            localResolvedSendable[0].operationId !== localResolution.generatedOperations[0].operationId) {
          throw new Error("KEEP_LOCAL did not atomically preserve local data, rebase a fresh operation and supersede old drafts.");
        }
        const duplicateResolutionRejected = await conflictRepository.resolveConflict({
          conflictId: firstConflict.conflict.conflictId, choice: "KEEP_LOCAL"
        }).then(() => false, () => true);
        if (!duplicateResolutionRejected) throw new Error("A resolved conflict was resolved a second time.");

        const remoteChoiceNote = await localRepository.create();
        await localRepository.associateWithWorkspace(remoteChoiceNote.id, conflictAssociation.workspaceId);
        await localRepository.addImages(remoteChoiceNote.id, [new File(["remote-choice-image"], "remote-choice.png", { type: "image/png" })]);
        const remoteChoiceAssociation = await localRepository.getNoteSyncMetadata(remoteChoiceNote.id);
        const remoteChoiceOutbox = await localRepository.listOutbox(remoteChoiceNote.id);
        const remoteChoice = await conflictRepository.createConflict({
          workspaceId: conflictAssociation.workspaceId,
          localNote: (await localRepository.list()).find(note => note.id === remoteChoiceNote.id)!,
          association: remoteChoiceAssociation!,
          remoteCandidate: { ...conflictRemote, id: remoteChoiceNote.id, title: "Authoritative remote", content: "Remote body", version: 1 },
          reason: "LOCAL_DIVERGED",
          blockingOperationIds: remoteChoiceOutbox.map(item => item.operationId)
        });
        const acceptedRemote = await conflictRepository.resolveConflict({
          conflictId: remoteChoice.conflict.conflictId, choice: "ACCEPT_REMOTE"
        });
        if (acceptedRemote.generatedOperations.length !== 0 ||
            acceptedRemote.note.title !== "Authoritative remote" ||
            acceptedRemote.note.images.length !== 1 ||
            (await localRepository.listSendableOutbox(remoteChoiceNote.id)).length !== 0) {
          throw new Error("ACCEPT_REMOTE did not adopt the remote baseline while preserving local images and suppressing old drafts.");
        }

        const mergeNote = await localRepository.create();
        await localRepository.associateWithWorkspace(mergeNote.id, conflictAssociation.workspaceId);
        const mergeAssociation = await localRepository.getNoteSyncMetadata(mergeNote.id);
        const mergeOutbox = await localRepository.listOutbox(mergeNote.id);
        const mergeConflict = await conflictRepository.createConflict({
          workspaceId: conflictAssociation.workspaceId,
          localNote: (await localRepository.list()).find(note => note.id === mergeNote.id)!,
          association: mergeAssociation!,
          remoteCandidate: {
            ...conflictRemote, id: mergeNote.id, title: "Remote tombstone", content: "Remote deleted body",
            version: 4, deletedAt: "2026-11-19T06:30:00.000Z"
          },
          reason: "REMOTE_TOMBSTONE_WITH_LOCAL_CHANGES",
          blockingOperationIds: mergeOutbox.map(item => item.operationId)
        });
        const manualResolution = await conflictRepository.resolveConflict({
          conflictId: mergeConflict.conflict.conflictId,
          choice: "MANUAL_MERGE",
          manualCandidate: { title: "Merged title", content: "Merged content" }
        });
        if (manualResolution.generatedOperations.map(item => item.operation).join(",") !== "RESTORE,UPDATE" ||
            manualResolution.generatedOperations.map(item => item.baseVersion).join(",") !== "4,5" ||
            manualResolution.generatedOperations.map(item => item.localSequence).join(",") !== "2,3" ||
            manualResolution.note.deletedAt !== null ||
            (await localRepository.listSendableOutbox(mergeNote.id)).length !== 2) {
          throw new Error("MANUAL_MERGE did not produce an ordered RESTORE/UPDATE chain from the remote tombstone.");
        }
        conflictRepository.close();

        // Durable accepted/duplicate Push acknowledgement: receipt, baseline/version and exact Outbox deletion are atomic.
        const pushAckRepository = new SharedNotesPushAckRepository({ databaseName, indexedDBFactory: indexedDB });
        const ackNote = await localRepository.create();
        await localRepository.associateWithWorkspace(ackNote.id, conflictAssociation.workspaceId);
        const ackCreateOperation = (await localRepository.listOutbox(ackNote.id))[0];
        const ackCreateResult = {
          operationId: ackCreateOperation.operationId, status: "accepted" as const,
          serverVersion: 1, changeCursor: "push-change-cursor-1"
        };
        const ackCreateApplied = await pushAckRepository.applyAcknowledgements([ackCreateResult]);
        pushAckRepository.close();
        const restartedPushAckRepository = new SharedNotesPushAckRepository({ databaseName, indexedDBFactory: indexedDB });
        const ackCreateMetadata = await localRepository.getNoteSyncMetadata(ackNote.id);
        const ackCreateOutbox = await localRepository.listOutbox(ackNote.id);
        if (ackCreateApplied.length !== 1 || ackCreateApplied[0].replayed ||
            ackCreateMetadata?.serverVersion !== 1 ||
            ackCreateMetadata.acknowledgedBaseline?.title !== ackNote.title ||
            ackCreateMetadata.acknowledgedBaseline?.content !== ackNote.content ||
            ackCreateOutbox.length !== 0 ||
            (await localRepository.list()).find(note => note.id === ackNote.id)?.title !== ackNote.title) {
          throw new Error("CREATE acknowledgement did not atomically advance baseline and retire only its Outbox record.");
        }
        const ackCreateReplay = await restartedPushAckRepository.applyAcknowledgements([ackCreateResult]);
        const ackCreateDuplicateReplay = await restartedPushAckRepository.applyAcknowledgements([{
          ...ackCreateResult, status: "duplicate" as const
        }]);
        const changedAckReplayRejected = await restartedPushAckRepository.applyAcknowledgements([{
          ...ackCreateResult, changeCursor: "different-cursor"
        }]).then(() => false, () => true);
        if (!ackCreateReplay[0]?.replayed || !ackCreateDuplicateReplay[0]?.replayed || !changedAckReplayRejected ||
            (await restartedPushAckRepository.getReceipt(ackCreateOperation.operationId))?.serverVersion !== 1) {
          throw new Error("Push acknowledgement replay receipt was not durable or accepted a changed replay.");
        }

        await localRepository.update(ackNote.id, { title: "Acknowledged update", content: "Second durable version" });
        const ackUpdateOperation = (await localRepository.listOutbox(ackNote.id))[0];
        const ackUpdateResult = {
          operationId: ackUpdateOperation.operationId, status: "duplicate" as const,
          serverVersion: 2, changeCursor: "push-change-cursor-2"
        };
        const ackUpdateApplied = await restartedPushAckRepository.applyAcknowledgements([ackUpdateResult]);
        const ackUpdateMetadata = await localRepository.getNoteSyncMetadata(ackNote.id);
        if (ackUpdateApplied[0]?.replayed || ackUpdateMetadata?.serverVersion !== 2 ||
            ackUpdateMetadata.acknowledgedBaseline?.title !== "Acknowledged update" ||
            ackUpdateMetadata.acknowledgedBaseline?.content !== "Second durable version" ||
            (await localRepository.listOutbox(ackNote.id)).length !== 0) {
          throw new Error("Duplicate UPDATE acknowledgement did not advance the baseline correctly.");
        }

        await localRepository.setDeleted(ackNote.id, true);
        const deleteOperation = (await localRepository.listOutbox(ackNote.id))[0];
        await restartedPushAckRepository.applyAcknowledgements([{
          operationId: deleteOperation.operationId, status: "accepted",
          serverVersion: 3, changeCursor: "push-delete-cursor-3"
        }]);
        const deletedBaseline = await localRepository.getNoteSyncMetadata(ackNote.id);
        if (deletedBaseline?.serverVersion !== 3 || !deletedBaseline.acknowledgedBaseline?.deletedAt) {
          throw new Error("DELETE acknowledgement did not persist the tombstone baseline.");
        }
        await localRepository.setDeleted(ackNote.id, false);
        const restoreOperation = (await localRepository.listOutbox(ackNote.id))[0];
        await restartedPushAckRepository.applyAcknowledgements([{
          operationId: restoreOperation.operationId, status: "duplicate",
          serverVersion: 4, changeCursor: "push-restore-cursor-4"
        }]);
        const restoredBaseline = await localRepository.getNoteSyncMetadata(ackNote.id);
        if (restoredBaseline?.serverVersion !== 4 || restoredBaseline.acknowledgedBaseline?.deletedAt !== null) {
          throw new Error("RESTORE acknowledgement did not clear the acknowledged tombstone.");
        }

        const orderNote = await localRepository.create();
        await localRepository.associateWithWorkspace(orderNote.id, conflictAssociation.workspaceId);
        await localRepository.update(orderNote.id, { title: "Queued second", content: "Must wait for CREATE" });
        const orderedOutbox = await localRepository.listOutbox(orderNote.id);
        const outOfOrderAckRejected = await restartedPushAckRepository.applyAcknowledgements([{
          operationId: orderedOutbox[1].operationId, status: "accepted",
          serverVersion: 2, changeCursor: "out-of-order-cursor"
        }]).then(() => false, () => true);
        if (!outOfOrderAckRejected || (await localRepository.listOutbox(orderNote.id)).length !== 2) {
          throw new Error("An out-of-order acknowledgement retired a later operation.");
        }
        await restartedPushAckRepository.applyAcknowledgements([{
          operationId: orderedOutbox[0].operationId, status: "accepted",
          serverVersion: 1, changeCursor: "ordered-create-cursor"
        }]);
        await restartedPushAckRepository.applyAcknowledgements([{
          operationId: orderedOutbox[1].operationId, status: "accepted",
          serverVersion: 2, changeCursor: "ordered-update-cursor"
        }]);
        if ((await localRepository.listOutbox(orderNote.id)).length !== 0 ||
            (await localRepository.getNoteSyncMetadata(orderNote.id))?.serverVersion !== 2) {
          throw new Error("Sequential CREATE/UPDATE acknowledgements did not drain in version order.");
        }

        const supersededAckRejected = await restartedPushAckRepository.applyAcknowledgements([{
          operationId: firstConflict.conflict.blockingOperationIds[0],
          status: "accepted", serverVersion: 1, changeCursor: "late-superseded-ack"
        }]).then(() => false, () => true);
        if (!supersededAckRejected) throw new Error("A late acknowledgement for a superseded draft was accepted.");
        restartedPushAckRepository.close();

        // Device signing key is non-extractable, structured-cloned into IndexedDB,
        // survives repository restart, and can sign without exporting private bytes.
        const keyRepository = new SharedNotesDeviceKeyRepository({ databaseName, indexedDBFactory: indexedDB });
        const signingKey = await keyRepository.getOrCreateSigningKey();
        const canonicalRequest = "MYSTICOS-SHARED-NOTES-REQUEST-V1\\nPOST\\n/v1/sync/push\\n1794971045\\n123e4567-e89b-42d3-a456-426614174000\\nAAECAwQFBgcICQoLDA0ODw\\ne3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
        const signature = await keyRepository.sign(canonicalRequest);
        const signatureVerified = await keyRepository.verify(canonicalRequest, signature);
        const tamperedSignatureRejected = !(await keyRepository.verify(canonicalRequest + "x", signature));
        if (signingKey.privateKey.extractable !== false || signingKey.privateKey.type !== "private" ||
            signature.byteLength !== 64 || !signatureVerified || !tamperedSignatureRejected ||
            !signingKey.publicJwk.x || !signingKey.publicJwk.y) {
          throw new Error("Device signing key was extractable, malformed, or failed its Web Crypto signature checks.");
        }
        keyRepository.close();
        const reopenedKeyRepository = new SharedNotesDeviceKeyRepository({ databaseName, indexedDBFactory: indexedDB });
        const reopenedSigningKey = await reopenedKeyRepository.getSigningKey();
        const reopenedSignature = await reopenedKeyRepository.sign(canonicalRequest);
        const reopenedSignatureVerified = await reopenedKeyRepository.verify(canonicalRequest, reopenedSignature);
        if (!reopenedSigningKey || reopenedSigningKey.keyId !== signingKey.keyId ||
            reopenedSigningKey.privateKey.extractable !== false || !reopenedSignatureVerified) {
          throw new Error("Persisted non-extractable device signing CryptoKey did not survive IndexedDB repository restart.");
        }
        reopenedKeyRepository.close();

        // ECDH is a separate non-extractable key pair. Prove interoperability
        // with an ephemeral peer and ensure the derived AES-GCM key survives
        // a repository restart without exposing raw shared bits.
        const ecdhRepository = new SharedNotesDeviceKeyRepository({ databaseName, indexedDBFactory: indexedDB });
        const ecdhKey = await ecdhRepository.getOrCreateEcdhKey();
        const repeatedEcdhKey = await ecdhRepository.getOrCreateEcdhKey();
        const peerPair = await crypto.subtle.generateKey(
          { name: "ECDH", namedCurve: "P-256" },
          true,
          ["deriveBits"]
        ) as CryptoKeyPair;
        const peerPublicJwk = await crypto.subtle.exportKey("jwk", peerPair.publicKey);
        const hkdfSalt = crypto.getRandomValues(new Uint8Array(32));
        const asOwnedArrayBuffer = (bytes: Uint8Array): ArrayBuffer => {
          const copy = new Uint8Array(bytes.byteLength);
          copy.set(bytes);
          return copy.buffer;
        };
        const hkdfInfo = "MYSTICOS-SHARED-NOTES-DEK-WRAP-V1|synthetic-workspace|device-a|device-b|1";
        const localWrappingKey = await ecdhRepository.deriveWrappingKey(peerPublicJwk, hkdfSalt, hkdfInfo);
        const localEcdhPublic = await crypto.subtle.importKey(
          "jwk",
          {
            kty: "EC",
            crv: "P-256",
            x: ecdhKey.publicJwk.x,
            y: ecdhKey.publicJwk.y,
            ext: true,
            key_ops: []
          },
          { name: "ECDH", namedCurve: "P-256" },
          false,
          []
        );
        const peerSharedBits = await crypto.subtle.deriveBits(
          { name: "ECDH", public: localEcdhPublic },
          peerPair.privateKey,
          256
        );
        const peerHkdfMaterial = await crypto.subtle.importKey("raw", peerSharedBits, "HKDF", false, ["deriveKey"]);
        const peerWrappingKey = await crypto.subtle.deriveKey(
          {
            name: "HKDF",
            hash: "SHA-256",
            salt: asOwnedArrayBuffer(hkdfSalt),
            info: asOwnedArrayBuffer(new TextEncoder().encode(hkdfInfo))
          },
          peerHkdfMaterial,
          { name: "AES-GCM", length: 256 },
          false,
          ["encrypt", "decrypt"]
        );
        const envelopePlaintext = new TextEncoder().encode("synthetic DEK envelope interoperability check");
        const envelopeNonce = crypto.getRandomValues(new Uint8Array(12));
        const envelopeCiphertext = await crypto.subtle.encrypt(
          { name: "AES-GCM", iv: asOwnedArrayBuffer(envelopeNonce) },
          localWrappingKey,
          asOwnedArrayBuffer(envelopePlaintext)
        );
        const peerDecrypted = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: asOwnedArrayBuffer(envelopeNonce) },
          peerWrappingKey,
          envelopeCiphertext
        );
        const ecdhInteropVerified = new TextDecoder().decode(peerDecrypted) ===
          "synthetic DEK envelope interoperability check";
        const malformedEcdhPublicKeyRejected = await ecdhRepository.deriveWrappingKey(
          { kty: "EC", crv: "P-256", x: "invalid", y: "invalid", d: "must-not-accept" },
          hkdfSalt,
          hkdfInfo
        ).then(() => false, () => true);
        const unknownEcdhJwkMemberRejected = await ecdhRepository.deriveWrappingKey(
          { ...peerPublicJwk, unexpected: "not-allowed" },
          hkdfSalt,
          hkdfInfo
        ).then(() => false, () => true);
        if (ecdhKey.privateKey.extractable !== false || ecdhKey.privateKey.type !== "private" ||
            ecdhKey.privateKey.algorithm.name !== "ECDH" ||
            (ecdhKey.privateKey.algorithm as EcKeyAlgorithm).namedCurve !== "P-256" ||
            !ecdhKey.privateKey.usages.includes("deriveBits") ||
            !ecdhKey.publicJwk.x || !ecdhKey.publicJwk.y ||
            ecdhKey.keyId !== repeatedEcdhKey.keyId || ecdhKey.keyId === signingKey.keyId ||
            localWrappingKey.extractable !== false || !ecdhInteropVerified ||
            !malformedEcdhPublicKeyRejected || !unknownEcdhJwkMemberRejected) {
          throw new Error("ECDH key persistence, key separation, HKDF derivation or peer interoperability failed.");
        }
        ecdhRepository.close();
        const reopenedEcdhRepository = new SharedNotesDeviceKeyRepository({ databaseName, indexedDBFactory: indexedDB });
        const reopenedEcdhKey = await reopenedEcdhRepository.getEcdhKey();
        const reopenedWrappingKey = await reopenedEcdhRepository.deriveWrappingKey(peerPublicJwk, hkdfSalt, hkdfInfo);
        const reopenedCiphertext = await crypto.subtle.encrypt(
          { name: "AES-GCM", iv: asOwnedArrayBuffer(envelopeNonce) },
          reopenedWrappingKey,
          asOwnedArrayBuffer(envelopePlaintext)
        );
        const reopenedPeerDecrypted = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: asOwnedArrayBuffer(envelopeNonce) },
          peerWrappingKey,
          reopenedCiphertext
        );
        if (!reopenedEcdhKey || reopenedEcdhKey.keyId !== ecdhKey.keyId ||
            reopenedEcdhKey.privateKey.extractable !== false ||
            new TextDecoder().decode(reopenedPeerDecrypted) !== "synthetic DEK envelope interoperability check") {
          throw new Error("The non-extractable ECDH CryptoKey did not survive repository restart.");
        }
        reopenedEcdhRepository.close();

        const identityRepository = new SharedNotesDeviceKeyRepository({ databaseName, indexedDBFactory: indexedDB });
        const localIdentity = await identityRepository.getOrCreateLocalIdentity();
        const repeatedIdentity = await identityRepository.getOrCreateLocalIdentity();
        if (localIdentity.localDeviceId !== repeatedIdentity.localDeviceId ||
            localIdentity.signingKeyId !== signingKey.keyId ||
            localIdentity.ecdhKeyId !== ecdhKey.keyId ||
            localIdentity.enrollmentState !== "unpaired" ||
            localIdentity.hubDeviceId !== null ||
            localIdentity.workspaceId !== null ||
            localIdentity.schemaVersion !== 2) {
          throw new Error("Local device identity was not stable, key-bound, or correctly left unpaired.");
        }
        identityRepository.close();
        const reopenedIdentityRepository = new SharedNotesDeviceKeyRepository({ databaseName, indexedDBFactory: indexedDB });
        const persistedIdentity = await reopenedIdentityRepository.getLocalIdentity();
        if (!persistedIdentity || persistedIdentity.localDeviceId !== localIdentity.localDeviceId ||
            persistedIdentity.signingKeyId !== localIdentity.signingKeyId ||
            persistedIdentity.ecdhKeyId !== localIdentity.ecdhKeyId ||
            persistedIdentity.enrollmentState !== "unpaired" ||
            persistedIdentity.hubDeviceId !== null ||
            persistedIdentity.workspaceId !== null ||
            persistedIdentity.schemaVersion !== 2) {
          throw new Error("Local device identity did not persist across repository restart.");
        }
        reopenedIdentityRepository.close();

        // Validate in-place migration of the previously persisted v1 identity.
        const legacyIdentityDatabaseName = `${databaseName}-legacy-identity`;
        const legacyIdentityRepository = new SharedNotesDeviceKeyRepository({
          databaseName: legacyIdentityDatabaseName,
          indexedDBFactory: indexedDB
        });
        const legacySigningKey = await legacyIdentityRepository.getOrCreateSigningKey();
        const legacyLocalDeviceId = crypto.randomUUID();
        const legacyCreatedAt = "2026-01-02T03:04:05.000Z";
        const legacyDb = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open(legacyIdentityDatabaseName);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        try {
          const transaction = legacyDb.transaction("deviceKeys", "readwrite");
          transaction.objectStore("deviceKeys").put({
            id: "local-device-identity",
            recordKind: "local-device-identity",
            localDeviceId: legacyLocalDeviceId,
            signingKeyId: legacySigningKey.keyId,
            enrollmentState: "unpaired",
            createdAt: legacyCreatedAt,
            schemaVersion: 1
          });
          await new Promise<void>((resolve, reject) => {
            transaction.oncomplete = () => resolve();
            transaction.onabort = () => reject(transaction.error);
            transaction.onerror = () => reject(transaction.error);
          });
        } finally {
          legacyDb.close();
        }
        const migratedLegacyIdentity = await legacyIdentityRepository.getLocalIdentity();
        const migratedEcdhKey = await legacyIdentityRepository.getEcdhKey();
        if (!migratedLegacyIdentity ||
            migratedLegacyIdentity.localDeviceId !== legacyLocalDeviceId ||
            migratedLegacyIdentity.signingKeyId !== legacySigningKey.keyId ||
            !migratedEcdhKey ||
            migratedLegacyIdentity.ecdhKeyId !== migratedEcdhKey.keyId ||
            migratedLegacyIdentity.enrollmentState !== "unpaired" ||
            migratedLegacyIdentity.hubDeviceId !== null ||
            migratedLegacyIdentity.workspaceId !== null ||
            migratedLegacyIdentity.createdAt !== legacyCreatedAt ||
            migratedLegacyIdentity.schemaVersion !== 2) {
          throw new Error("Legacy v1 identity did not migrate in place while preserving its identity and signing key.");
        }
        legacyIdentityRepository.close();
        await new Promise<void>((resolve, reject) => {
          const request = indexedDB.deleteDatabase(legacyIdentityDatabaseName);
          request.onsuccess = () => resolve();
          request.onerror = () => reject(request.error);
          request.onblocked = () => reject(new Error("Legacy identity test database deletion was blocked."));
        });

        // Exercise the local enrollment state machine in an isolated test DB.
        const stateDatabaseName = `${databaseName}-identity-state`;
        const stateRepository = new SharedNotesDeviceKeyRepository({
          databaseName: stateDatabaseName,
          indexedDBFactory: indexedDB
        });
        const stateIdentity = await stateRepository.getOrCreateLocalIdentity();
        const enrollmentRequestRepository = new SharedNotesEnrollmentRequestRepository({
          databaseName: stateDatabaseName, indexedDBFactory: indexedDB
        });
        const localRequestId = crypto.randomUUID();
        const localRequestHash = "a".repeat(64);
        const preparedEnrollmentRequest = await enrollmentRequestRepository.prepare({
          requestId: localRequestId, requestHash: localRequestHash, kind: "pair"
        });
        const identicalPrepareReplay = await enrollmentRequestRepository.prepare({
          requestId: localRequestId, requestHash: localRequestHash, kind: "pair"
        });
        const changedRequestIdReuseRejected = await enrollmentRequestRepository.prepare({
          requestId: localRequestId, requestHash: "b".repeat(64), kind: "pair"
        }).then(() => false, () => true);
        const unknownEnrollmentRequest = await enrollmentRequestRepository.markOutcomeUnknown(localRequestId, localRequestHash);
        const exactRetryAfterUnknown = await enrollmentRequestRepository.assertExactRetry(localRequestId, localRequestHash);
        const requestPendingDeviceId = crypto.randomUUID();
        const requestPendingWorkspaceId = crypto.randomUUID();
        const persistedPendingRequest = await enrollmentRequestRepository.recordPending(
          localRequestId, localRequestHash, requestPendingDeviceId, requestPendingWorkspaceId
        );
        const identityAfterPendingRequest = await stateRepository.getLocalIdentity();
        const cancellationRequested = await enrollmentRequestRepository.requestCancellation(localRequestId, localRequestHash);
        const cancelledEnrollmentRequest = await enrollmentRequestRepository.recordTerminalStatus(
          localRequestId, localRequestHash, "cancelled"
        );
        const identityAfterRequestCancellation = await stateRepository.getLocalIdentity();
        const terminalRequestRetryRejected = await enrollmentRequestRepository.assertExactRetry(
          localRequestId, localRequestHash
        ).then(() => false, () => true);
        const unknownRequestId = crypto.randomUUID();
        const unknownRequestHash = "c".repeat(64);
        await enrollmentRequestRepository.prepare({
          requestId: unknownRequestId, requestHash: unknownRequestHash, kind: "pair"
        });
        await enrollmentRequestRepository.markOutcomeUnknown(unknownRequestId, unknownRequestHash);
        const unknownOutcomeExpired = await enrollmentRequestRepository.recordTerminalStatus(
          unknownRequestId, unknownRequestHash, "expired"
        );
        const identityAfterUnknownExpiry = await stateRepository.getLocalIdentity();
        const corruptRequestDb = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open(stateDatabaseName);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        await new Promise<void>((resolve, reject) => {
          const transaction = corruptRequestDb.transaction("deviceKeys", "readwrite");
          transaction.objectStore("deviceKeys").put({
            id: "enrollment-request:corrupt",
            recordKind: "enrollment-request"
          });
          transaction.oncomplete = () => resolve();
          transaction.onabort = () => reject(transaction.error);
          transaction.onerror = () => reject(transaction.error);
        });
        corruptRequestDb.close();
        const corruptRequestRecordFailsClosed = await enrollmentRequestRepository.prepare({
          requestId: crypto.randomUUID(), requestHash: "d".repeat(64), kind: "pair"
        }).then(() => false, () => true);
        const cleanupCorruptRequestDb = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open(stateDatabaseName);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        await new Promise<void>((resolve, reject) => {
          const transaction = cleanupCorruptRequestDb.transaction("deviceKeys", "readwrite");
          transaction.objectStore("deviceKeys").delete("enrollment-request:corrupt");
          transaction.oncomplete = () => resolve();
          transaction.onabort = () => reject(transaction.error);
          transaction.onerror = () => reject(transaction.error);
        });
        cleanupCorruptRequestDb.close();
        const directApprovalRejected = await stateRepository.markEnrollmentApproved(
          crypto.randomUUID(),
          crypto.randomUUID()
        ).then(() => false, () => true);
        const pendingDeviceId = crypto.randomUUID();
        const pendingWorkspaceId = crypto.randomUUID();
        const pendingIdentity = await stateRepository.markEnrollmentPending(pendingDeviceId, pendingWorkspaceId);
        const directApprovalWhilePendingRejected = await stateRepository.markEnrollmentApproved(
          pendingDeviceId, pendingWorkspaceId
        ).then(() => false, () => true);
        const cancelledIdentity = await stateRepository.cancelPendingEnrollment();
        const retriedPendingIdentity = await stateRepository.markEnrollmentPending(pendingDeviceId, pendingWorkspaceId);
        const pendingBinding = await stateRepository.getPendingEnrollmentBinding();
        const hubPair = await crypto.subtle.generateKey(
          { name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]
        );
        const hubJwk = await crypto.subtle.exportKey("jwk", hubPair.publicKey);
        const receiptNow = new Date();
        const trustManifest = {
          schemaVersion: 1,
          keyId: crypto.randomUUID(),
          algorithm: "ECDSA-P256-SHA256",
          publicJwk: hubJwk,
          notBefore: new Date(receiptNow.getTime() - 60 * 60_000).toISOString(),
          notAfter: new Date(receiptNow.getTime() + 24 * 60 * 60_000).toISOString()
        };
        const trustDigest = await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(hubTrustAnchor.canonicalizeHubTrustAnchor(trustManifest))
        );
        const trustPin = Array.from(new Uint8Array(trustDigest), byte => byte.toString(16).padStart(2, "0")).join("");
        const verifiedHubTrustAnchor = await hubTrustAnchor.verifyBundledHubTrustAnchor(
          trustManifest, trustPin, receiptNow
        );
        const modifiedTrustAnchorRejected = await hubTrustAnchor.verifyBundledHubTrustAnchor(
          { ...trustManifest, publicJwk: { ...hubJwk, x: "A".repeat(43) } }, trustPin, receiptNow
        ).then(() => false, () => true);
        const copiedTrustAnchorRejected = !hubTrustAnchor.isVerifiedHubTrustAnchor({ ...verifiedHubTrustAnchor });
        if (!hubTrustAnchor.isVerifiedHubTrustAnchor(verifiedHubTrustAnchor) ||
            !modifiedTrustAnchorRejected || !copiedTrustAnchorRejected) {
          throw new Error("Hub trust anchor pinning accepted a modified or copied anchor.");
        }
        // Durable Hub trust lifecycle: initialize, stage, restart, activate, and retain history.
        const trustStateRepository = new SharedNotesHubTrustStateRepository({
          databaseName: stateDatabaseName,
          indexedDBFactory: indexedDB
        });
        const initialTrustState = await trustStateRepository.initializeFromReleaseAnchor(verifiedHubTrustAnchor);
        const nextHubPair = await crypto.subtle.generateKey(
          { name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]
        );
        const nextHubJwk = await crypto.subtle.exportKey("jwk", nextHubPair.publicKey);
        const activateAt = new Date(receiptNow.getTime() + 60_000).toISOString();
        const retirePreviousAt = new Date(receiptNow.getTime() + 3 * 60_000).toISOString();
        const nextTrustManifest = {
          schemaVersion: 1,
          keyId: crypto.randomUUID(),
          algorithm: "ECDSA-P256-SHA256",
          publicJwk: nextHubJwk,
          notBefore: activateAt,
          notAfter: new Date(receiptNow.getTime() + 24 * 60 * 60_000).toISOString()
        };
        const nextTrustDigest = await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(hubTrustAnchor.canonicalizeHubTrustAnchor(nextTrustManifest))
        );
        const nextTrustFingerprint = Array.from(new Uint8Array(nextTrustDigest), byte => byte.toString(16).padStart(2, "0")).join("");
        const unsignedRotation = {
          schemaVersion: 1 as const,
          sequence: 2,
          previousKeyId: verifiedHubTrustAnchor.keyId,
          previousFingerprintSha256: verifiedHubTrustAnchor.fingerprintSha256,
          nextManifest: nextTrustManifest,
          nextFingerprintSha256: nextTrustFingerprint,
          issuedAt: receiptNow.toISOString(),
          activateAt,
          retirePreviousAt
        };
        const rotationSignatureBytes = await crypto.subtle.sign(
          { name: "ECDSA", hash: "SHA-256" },
          hubPair.privateKey,
          new TextEncoder().encode(hubTrustAnchorRotation.canonicalizeHubTrustAnchorRotation(unsignedRotation))
        );
        const rotationSignatureBinary = Array.from(new Uint8Array(rotationSignatureBytes), byte => String.fromCharCode(byte)).join("");
        const rotationSignature = btoa(rotationSignatureBinary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
        const verifiedRotation = await hubTrustAnchorRotation.verifyHubTrustAnchorRotation(
          { ...unsignedRotation, signature: rotationSignature }, verifiedHubTrustAnchor, 1, receiptNow
        );
        const stagedTrustState = await trustStateRepository.stageVerifiedRotation(verifiedRotation);
        const duplicateStage = await trustStateRepository.stageVerifiedRotation(verifiedRotation);
        const earlyActivation = await trustStateRepository.activateDueRotation(
          new Date(receiptNow.getTime() + 30_000)
        );
        trustStateRepository.close();
        const restartedTrustRepository = new SharedNotesHubTrustStateRepository({
          databaseName: stateDatabaseName,
          indexedDBFactory: indexedDB
        });
        const recoveredTrustState = await restartedTrustRepository.getState();
        const activeSuccessor = await restartedTrustRepository.getActiveAnchor(new Date(activateAt));
        const activatedTrustState = await restartedTrustRepository.getState();
        const historicalOldAnchor = await restartedTrustRepository.getAnchorForHistoricalReceipt(
          verifiedHubTrustAnchor.keyId,
          new Date(receiptNow.getTime() + 120_000).toISOString()
        );
        const retiredOldReceiptRejected = await restartedTrustRepository.getAnchorForHistoricalReceipt(
          verifiedHubTrustAnchor.keyId,
          retirePreviousAt
        ).then(() => false, () => true);
        const trustStateReinitializationRejected = await restartedTrustRepository.initializeFromReleaseAnchor(
          verifiedHubTrustAnchor
        ).then(() => false, () => true);
        const validTrustStateBeforeRollback = await restartedTrustRepository.getState();
        if (!validTrustStateBeforeRollback) throw new Error("Cannot snapshot valid trust state before rollback test.");
        const trustDb = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open(stateDatabaseName);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        await new Promise<void>((resolve, reject) => {
          const transaction = trustDb.transaction("deviceKeys", "readwrite");
          const store = transaction.objectStore("deviceKeys");
          const request = store.get("hub-trust-state");
          request.onsuccess = () => {
            const state = request.result;
            store.put({ ...state, highestSequence: 1, stateVersion: state.stateVersion + 1 });
          };
          transaction.oncomplete = () => resolve();
          transaction.onabort = () => reject(transaction.error);
          transaction.onerror = () => reject(transaction.error);
        });
        trustDb.close();
        const trustRollbackCorruptionRejected = await restartedTrustRepository.getState()
          .then(() => false, () => true);
        const restoreTrustDb = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open(stateDatabaseName);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        await new Promise<void>((resolve, reject) => {
          const transaction = restoreTrustDb.transaction("deviceKeys", "readwrite");
          transaction.objectStore("deviceKeys").put(validTrustStateBeforeRollback);
          transaction.oncomplete = () => resolve();
          transaction.onabort = () => reject(transaction.error);
          transaction.onerror = () => reject(transaction.error);
        });
        restoreTrustDb.close();
        const restoredTrustState = await restartedTrustRepository.getState();
        if (!restoredTrustState || restoredTrustState.stateVersion !== validTrustStateBeforeRollback.stateVersion) {
          throw new Error("Valid Hub trust state was not restored after isolated rollback-corruption test.");
        }
        const trustStateRestartAndActivationPassed = Boolean(
          initialTrustState.highestSequence === 1 &&
          stagedTrustState.highestSequence === 2 && stagedTrustState.active.manifest.keyId === verifiedHubTrustAnchor.keyId &&
          duplicateStage.stateVersion === stagedTrustState.stateVersion &&
          earlyActivation.active.manifest.keyId === verifiedHubTrustAnchor.keyId &&
          recoveredTrustState?.highestSequence === 2 && recoveredTrustState.staged?.sequence === 2 &&
          activatedTrustState.highestSequence === 2 && activatedTrustState.staged === null &&
          activatedTrustState.active.manifest.keyId === nextTrustManifest.keyId &&
          activatedTrustState.history.length === 1 &&
          historicalOldAnchor.keyId === verifiedHubTrustAnchor.keyId &&
          retiredOldReceiptRejected &&
          activeSuccessor.keyId === nextTrustManifest.keyId &&
          trustStateReinitializationRejected &&
          trustRollbackCorruptionRejected
        );
        if (!trustStateRestartAndActivationPassed) {
          throw new Error("Durable Hub trust staging, restart recovery, activation, or history check failed.");
        }
        restartedTrustRepository.close();

        const unsignedReceipt = {
          schemaVersion: 2,
          receiptId: crypto.randomUUID(),
          requestId: crypto.randomUUID(),
          hubKeyId: verifiedHubTrustAnchor.keyId,
          deviceId: pendingDeviceId,
          workspaceId: pendingWorkspaceId,
          signingKeyId: pendingIdentity.signingKeyId,
          ecdhKeyId: pendingIdentity.ecdhKeyId,
          fingerprintSha256: pendingBinding.expectedFingerprintSha256,
          status: "approved" as const,
          issuedAt: new Date(receiptNow.getTime() - 60_000).toISOString(),
          expiresAt: new Date(receiptNow.getTime() + 10 * 60_000).toISOString()
        };
        const signatureBytes = await crypto.subtle.sign(
          { name: "ECDSA", hash: "SHA-256" },
          hubPair.privateKey,
          new TextEncoder().encode(enrollmentReceipt.canonicalizeEnrollmentReceipt(unsignedReceipt))
        );
        const signatureBinary = Array.from(new Uint8Array(signatureBytes), byte => String.fromCharCode(byte)).join("");
        const receiptSignature = btoa(signatureBinary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
        const rawReceipt = { ...unsignedReceipt, signature: receiptSignature };
        const verifiedReceipt = await enrollmentReceipt.verifyEnrollmentReceipt(
          rawReceipt, verifiedHubTrustAnchor, pendingBinding, receiptNow
        );
        const trustStateForReceipt = await trustStateRepository.getState();
        if (!trustStateForReceipt) throw new Error("Hub trust state disappeared before receipt acceptance.");
        const receiptTrustGuard = {
          expectedStateVersion: trustStateForReceipt.stateVersion,
          hubKeyId: verifiedHubTrustAnchor.keyId
        };
        const staleTrustGuardRejected = await stateRepository
          .acceptVerifiedEnrollmentReceipt(verifiedReceipt, {
            ...receiptTrustGuard,
            expectedStateVersion: receiptTrustGuard.expectedStateVersion - 1
          }).then(() => false, () => true);
        const collisionDb = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open(stateDatabaseName);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        try {
          const transaction = collisionDb.transaction("deviceKeys", "readwrite");
          transaction.objectStore("deviceKeys").add({
            id: "enrollment-receipt:" + verifiedReceipt.receiptId,
            recordKind: "synthetic-collision"
          });
          await new Promise<void>((resolve, reject) => {
            transaction.oncomplete = () => resolve();
            transaction.onabort = () => reject(transaction.error);
            transaction.onerror = () => reject(transaction.error);
          });
        } finally {
          collisionDb.close();
        }
        const atomicRollbackOnReceiptLedgerCollision = await stateRepository
          .acceptVerifiedEnrollmentReceipt(verifiedReceipt, receiptTrustGuard).then(() => false, () => true);
        const identityAfterRollback = await stateRepository.getLocalIdentity();
        const cleanupCollisionDb = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open(stateDatabaseName);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        try {
          const transaction = cleanupCollisionDb.transaction("deviceKeys", "readwrite");
          transaction.objectStore("deviceKeys").delete("enrollment-receipt:" + verifiedReceipt.receiptId);
          await new Promise<void>((resolve, reject) => {
            transaction.oncomplete = () => resolve();
            transaction.onabort = () => reject(transaction.error);
            transaction.onerror = () => reject(transaction.error);
          });
        } finally {
          cleanupCollisionDb.close();
        }
        const plainReceiptRejected = await stateRepository.acceptVerifiedEnrollmentReceipt({
          ...verifiedReceipt
        }, receiptTrustGuard).then(() => false, () => true);
        const approvedIdentity = await stateRepository.acceptVerifiedEnrollmentReceipt(verifiedReceipt, receiptTrustGuard);
        const enrollmentCoordinator = new SharedNotesEnrollmentCoordinator(stateRepository, trustStateRepository);
        const replayedIdentity = await enrollmentCoordinator.acceptApprovalReceipt(rawReceipt, receiptNow);
        const expiredReplayIdentity = await enrollmentCoordinator.acceptApprovalReceipt(
          rawReceipt, new Date(receiptNow.getTime() + 20 * 60_000)
        );
        const changedSignedReceipt = {
          ...unsignedReceipt,
          issuedAt: new Date(receiptNow.getTime() - 30_000).toISOString()
        };
        const changedSignatureBytes = await crypto.subtle.sign(
          { name: "ECDSA", hash: "SHA-256" },
          hubPair.privateKey,
          new TextEncoder().encode(enrollmentReceipt.canonicalizeEnrollmentReceipt(changedSignedReceipt))
        );
        const changedSignatureBinary = Array.from(new Uint8Array(changedSignatureBytes), byte => String.fromCharCode(byte)).join("");
        const changedSignedVerifiedReceipt = await enrollmentReceipt.verifyEnrollmentReceipt({
          ...changedSignedReceipt,
          signature: btoa(changedSignatureBinary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "")
        }, verifiedHubTrustAnchor, pendingBinding, receiptNow);
        const changedReplayRejected = await stateRepository.acceptVerifiedEnrollmentReceipt(
          changedSignedVerifiedReceipt, receiptTrustGuard
        ).then(() => false, () => true);
        const reusedRequestUnsigned = {
          ...unsignedReceipt,
          receiptId: crypto.randomUUID()
        };
        const reusedRequestSignatureBytes = await crypto.subtle.sign(
          { name: "ECDSA", hash: "SHA-256" },
          hubPair.privateKey,
          new TextEncoder().encode(enrollmentReceipt.canonicalizeEnrollmentReceipt(reusedRequestUnsigned))
        );
        const reusedRequestSignatureBinary = Array.from(new Uint8Array(reusedRequestSignatureBytes), byte => String.fromCharCode(byte)).join("");
        const reusedRequestVerifiedReceipt = await enrollmentReceipt.verifyEnrollmentReceipt({
          ...reusedRequestUnsigned,
          signature: btoa(reusedRequestSignatureBinary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "")
        }, verifiedHubTrustAnchor, pendingBinding, receiptNow);
        const requestIdReplayRejected = await stateRepository.acceptVerifiedEnrollmentReceipt(
          reusedRequestVerifiedReceipt, receiptTrustGuard
        ).then(() => false, () => true);
        const revokedIdentity = await stateRepository.markEnrollmentRevoked();
        const reactivationRejected = await stateRepository.markEnrollmentPending(
          crypto.randomUUID(), pendingWorkspaceId
        ).then(() => false, () => true);
        if (!directApprovalRejected || !directApprovalWhilePendingRejected ||
            !staleTrustGuardRejected || !atomicRollbackOnReceiptLedgerCollision || !identityAfterRollback ||
            identityAfterRollback.enrollmentState !== "pending" ||
            !plainReceiptRejected || !changedReplayRejected || !requestIdReplayRejected ||
            stateIdentity.enrollmentState !== "unpaired" ||
            pendingIdentity.enrollmentState !== "pending" ||
            cancelledIdentity.enrollmentState !== "unpaired" ||
            cancelledIdentity.hubDeviceId !== null ||
            cancelledIdentity.workspaceId !== null ||
            retriedPendingIdentity.enrollmentState !== "pending" ||
            approvedIdentity.enrollmentState !== "approved" ||
            replayedIdentity.enrollmentState !== "approved" ||
            expiredReplayIdentity.enrollmentState !== "approved" ||
            replayedIdentity.localDeviceId !== approvedIdentity.localDeviceId ||
            expiredReplayIdentity.localDeviceId !== approvedIdentity.localDeviceId ||
            revokedIdentity.enrollmentState !== "revoked" ||
            !reactivationRejected ||
            revokedIdentity.localDeviceId !== stateIdentity.localDeviceId ||
            revokedIdentity.signingKeyId !== stateIdentity.signingKeyId ||
            revokedIdentity.ecdhKeyId !== stateIdentity.ecdhKeyId) {
          throw new Error("Verified receipt acceptance, replay protection or local enrollment state transition failed.");
        }
        enrollmentRequestRepository.close();
        stateRepository.close();
        const reopenedStateRepository = new SharedNotesDeviceKeyRepository({
          databaseName: stateDatabaseName,
          indexedDBFactory: indexedDB
        });
        const persistedRevokedIdentity = await reopenedStateRepository.getLocalIdentity();
        const ledgerDb = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open(stateDatabaseName);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        let enrollmentReceiptLedgerPersistsAcrossRestart = false;
        try {
          const transaction = ledgerDb.transaction("deviceKeys", "readonly");
          const ledgerRecord = await new Promise<{ recordKind?: unknown; receiptDigest?: unknown; requestId?: unknown } | undefined>((resolve, reject) => {
            const request = transaction.objectStore("deviceKeys").get("enrollment-receipt:" + verifiedReceipt.receiptId);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
          });
          enrollmentReceiptLedgerPersistsAcrossRestart = ledgerRecord?.recordKind === "verified-enrollment-receipt" &&
            ledgerRecord?.receiptDigest === verifiedReceipt.receiptDigest &&
            ledgerRecord?.requestId === verifiedReceipt.requestId;
        } finally {
          ledgerDb.close();
        }
        if (!enrollmentReceiptLedgerPersistsAcrossRestart) {
          throw new Error("Accepted enrollment receipt ledger did not survive repository restart.");
        }
        if (!persistedRevokedIdentity ||
            persistedRevokedIdentity.enrollmentState !== "revoked" ||
            persistedRevokedIdentity.localDeviceId !== stateIdentity.localDeviceId) {
          throw new Error("Local enrollment state did not persist across repository restart.");
        }
        reopenedStateRepository.close();
        const tamperDb = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open(stateDatabaseName);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        try {
          const transaction = tamperDb.transaction("deviceKeys", "readwrite");
          const store = transaction.objectStore("deviceKeys");
          const current = await new Promise<Record<string, unknown> | undefined>((resolve, reject) => {
            const request = store.get("local-device-identity");
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
          });
          store.put({ ...current, ecdhKeyId: crypto.randomUUID() });
          await new Promise<void>((resolve, reject) => {
            transaction.oncomplete = () => resolve();
            transaction.onabort = () => reject(transaction.error);
            transaction.onerror = () => reject(transaction.error);
          });
        } finally {
          tamperDb.close();
        }
        const tamperedIdentityRepository = new SharedNotesDeviceKeyRepository({
          databaseName: stateDatabaseName,
          indexedDBFactory: indexedDB
        });
        const mismatchedKeyBindingRejected = await tamperedIdentityRepository
          .getLocalIdentity().then(() => false, () => true);
        tamperedIdentityRepository.close();
        if (!mismatchedKeyBindingRejected) {
          throw new Error("Local identity accepted a mismatched ECDH key reference.");
        }
        await new Promise<void>((resolve, reject) => {
          const request = indexedDB.deleteDatabase(stateDatabaseName);
          request.onsuccess = () => resolve();
          request.onerror = () => reject(request.error);
          request.onblocked = () => reject(new Error("Identity state test database deletion was blocked."));
        });

        const database = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open(databaseName);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        try {
          const stores = Array.from(database.objectStoreNames);
          if (!["notes", "syncMetadata", "resyncSessions", "resyncStaging", "resyncPageReceipts", "remoteProjectionOverrides", "inboxPageReceipts", "noteSyncMetadata", "syncOutbox", "syncConflicts", "syncOutboxSupersessions", "syncPushReceipts", "deviceKeys"].every(name => stores.includes(name))) {
            throw new Error("The v9 database is missing one or more required stores.");
          }
          if (!database.transaction("syncOutbox", "readonly").objectStore("syncOutbox").indexNames.contains("byNoteSequence")) {
            throw new Error("The Outbox per-note sequence uniqueness index is missing.");
          }
        } finally {
          database.close();
        }

        return {
          migrationV2ToV9: true,
          signingPrivateKeyNonExtractable: true,
          signingKeySignsAndVerifies: true,
          signingKeyRejectsTamperedRequest: true,
          signingKeyPersistsAcrossRepositoryRestart: true,
          ecdhPrivateKeyNonExtractable: true,
          ecdhKeyAgreementWithPeerSucceeds: true,
          ecdhKeyPersistsAcrossRepositoryRestart: true,
          ecdhRejectsMalformedPublicKey: true,
          ecdhRejectsUnknownJwkMembers: true,
          ecdhKeySeparateFromSigningKey: true,
          stableLocalDeviceIdentityCreated: true,
          localIdentityBoundToSigningAndEcdhKeys: true,
          legacyIdentityV1MigratesWithoutChangingLocalId: true,
          localIdentityRemainsUnpaired: true,
          localIdentityPersistsAcrossRepositoryRestart: true,
          directApprovalFromUnpairedRejected: true,
          enrollmentRequestPreparedDurably: preparedEnrollmentRequest.state === "prepared",
          identicalEnrollmentRequestPrepareIdempotent: identicalPrepareReplay.requestHash === preparedEnrollmentRequest.requestHash,
          changedEnrollmentRequestIdReuseRejected: changedRequestIdReuseRejected,
          outcomeUnknownRequestRetainsExactRetry: unknownEnrollmentRequest.state === "outcome-unknown" && exactRetryAfterUnknown.requestHash === localRequestHash,
          pendingResponseAndLocalIdentityCommitted: persistedPendingRequest.state === "pending" && identityAfterPendingRequest?.enrollmentState === "pending" && identityAfterPendingRequest.hubDeviceId === requestPendingDeviceId,
          cancellationRequiresHubTerminalStatus: cancellationRequested.state === "cancel-requested",
          terminalCancellationResetsIdentityAtomically: cancelledEnrollmentRequest.state === "cancelled" && identityAfterRequestCancellation?.enrollmentState === "unpaired",
          terminalEnrollmentRequestCannotBeRetried: terminalRequestRetryRejected,
          unknownOutcomeTerminalStatusReconcilesWithoutHubIdentity: unknownOutcomeExpired.state === "expired" && identityAfterUnknownExpiry?.enrollmentState === "unpaired",
          corruptEnrollmentRequestRecordFailsClosed: corruptRequestRecordFailsClosed,
          pendingEnrollmentCancellationResetsToUnpaired: true,
          enrollmentPendingToApprovedToRevoked: true,
          directApprovalWhilePendingRejected: true,
          receiptAcceptanceRejectsStaleTrustState: staleTrustGuardRejected,
          verifiedReceiptAcceptedAtomically: true,
          enrollmentCoordinatorReplaysDurableReceipt: replayedIdentity.localDeviceId === approvedIdentity.localDeviceId,
          identicalEnrollmentReceiptReplayIdempotent: true,
          expiredEnrollmentReceiptReplayIdempotent: expiredReplayIdentity.localDeviceId === approvedIdentity.localDeviceId,
          changedEnrollmentReceiptReplayRejected: true,
          reusedEnrollmentRequestIdRejected: true,
          unverifiedReceiptObjectRejected: true,
          receiptAcceptanceRollbackAtomic: true,
          enrollmentReceiptLedgerPersistsAcrossRestart: true,
          deviceFingerprintBoundToPersistedPublicKeys: true,
          hubTrustAnchorPinnedBeforeReceiptVerification: true,
          hubTrustAnchorRejectsModifiedManifest: true,
          hubTrustAnchorCopyRejected: true,
          hubTrustStateInitializedAndMonotonic: initialTrustState.highestSequence === 1 && stagedTrustState.highestSequence === 2,
          hubTrustRotationStagedIdempotently: duplicateStage.stateVersion === stagedTrustState.stateVersion,
          hubTrustRotationSurvivesRestart: recoveredTrustState?.highestSequence === 2 && recoveredTrustState.staged?.sequence === 2,
          hubTrustRotationActivatesAtomically: activatedTrustState.highestSequence === 2 && activatedTrustState.staged === null && activatedTrustState.active.manifest.keyId === nextTrustManifest.keyId,
          hubTrustHistoricalReceiptKeyRetained: historicalOldAnchor.keyId === verifiedHubTrustAnchor.keyId,
          retiredKeyRejectedForNewReceipts: retiredOldReceiptRejected,
          trustRootCannotBeSilentlyReplaced: trustStateReinitializationRejected,
          trustSequenceRollbackFailsClosed: trustRollbackCorruptionRejected,
          revokedIdentityCannotBeReactivated: true,
          enrollmentStatePersistsAcrossRepositoryRestart: true,
          mismatchedIdentityKeyBindingRejected: true,
          acceptedPushAckIsAtomic: true,
          duplicatePushAckAdvancesBaseline: true,
          deleteRestorePushAcksTrackTombstones: true,
          identicalPushAckReplayIsIdempotent: true,
          ackReceiptSurvivesRepositoryRestart: true,
          acceptedDuplicateReplayEquivalent: true,
          changedPushAckReplayRejected: true,
          outOfOrderPushAckRejected: true,
          supersededPushAckRejected: true,
          unresolvedConflictBlocksTextEditsAndSend: true,
          keepLocalResolutionRebasesFreshOperation: true,
          acceptRemoteResolutionPreservesImages: true,
          manualMergeFromTombstoneRestoresThenUpdates: true,
          resolvedConflictCannotBeReplayed: true,
          conflictCandidatesStoredSeparately: true,
          conflictImagesExcluded: true,
          identicalConflictRetryIdempotent: true,
          changedConflictCandidateRejected: true,
          unresolvedConflictMarkerDurable: true,
          unresolvedConflictQueryable: true,
          legacyNoteRemainsLocalOnly: true,
          explicitAssociationCreatesTextOnlyOutbox: true,
          duplicateAssociationRejected: true,
          associatedMutationsOrderedWithBaseVersions: true,
          localImageMutationsExcludedFromOutbox: true,
          associationAndOutboxRollbackAtomic: true,
          noteMutationAndOutboxRollbackAtomic: true,
          outboxSequenceUniquenessIndexPresent: true,
          localNotePreserved: true,
          imageBlobPreserved: true,
          requestIdDurable: true,
          pageAndCursorAtomic: true,
          identicalPageRetryIdempotent: true,
          changedPageRetryRejected: true,
          incompleteActivationRejected: true,
          activeSnapshotAndPullCursorCommitted: true,
          localDataUntouchedAfterActivation: true,
          restartResumeFromDurableCursor: true,
          committedPageRetryAfterRestartIdempotent: true,
          resumedSnapshotActivated: true,
          abandonedSessionRejectsPagesAndActivation: true,
          pullInboxAppliedToRemoteProjection: true,
          identicalPullPageRetryIdempotent: true,
          changedPullRetryRejected: true,
          staleRemoteVersionRejected: true,
          emptyPageCannotAdvanceCursor: true,
          localNoteAndImageUntouchedByInbox: true
        };
      } finally {
        localRepository.close();
        resyncRepository.close();
      }
    }, { databaseName });

    assert.equal(result.migrationV2ToV9, true);
    console.log("SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=PASS");
    console.log(JSON.stringify(result, null, 2));
  } finally {
    if (testPage) {
      await testPage.evaluate(async databaseName => {
        await new Promise<void>((resolve, reject) => {
          const request = indexedDB.deleteDatabase(databaseName);
          request.onsuccess = () => resolve();
          request.onerror = () => reject(request.error);
          request.onblocked = () => reject(new Error("Resync browser test database deletion was blocked."));
        });
      }, databaseName).catch(() => undefined);
    }
    await browser?.close();
    await server.close();
  }
}

void main().catch(error => {
  console.error("SHARED_NOTES_RESYNC_INDEXEDDB_BROWSER=FAIL");
  console.error(error);
  process.exitCode = 1;
});
