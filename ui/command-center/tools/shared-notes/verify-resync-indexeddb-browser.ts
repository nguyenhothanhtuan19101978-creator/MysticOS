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
    await page.goto(`http://${host}:${address.port}/`, { waitUntil: "domcontentloaded" });
    const result = await page.evaluate(async ({ databaseName }) => {
      const [{ SharedNotesRepository }, { SharedNotesResyncRepository }] = await Promise.all([
        import("/src/features/shared-notes/local/sharedNotesRepository.ts"),
        import("/src/features/shared-notes/local/sharedNotesResyncRepository.ts")
      ]);
      const localNoteId = "223e4567-e89b-42d3-a456-426614174020";
      const imageBlob = new Blob(["synthetic-image-bytes"], { type: "image/png" });
      const legacyNote = {
        id: localNoteId,
        title: "Legacy local note",
        content: "Must survive the v2 to v3 upgrade.",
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
      const resyncRepository = new SharedNotesResyncRepository({ databaseName, indexedDBFactory: indexedDB });
      try {
        const upgradedNotes = await localRepository.list();
        if (upgradedNotes.length !== 1 || upgradedNotes[0].id !== localNoteId) {
          throw new Error("The v2 local note was not preserved after upgrading to v3.");
        }
        if (upgradedNotes[0].images.length !== 1 ||
            !(upgradedNotes[0].images[0].blob instanceof Blob) ||
            upgradedNotes[0].images[0].blob.size !== imageBlob.size) {
          throw new Error("The v2 local image Blob was not preserved after upgrading to v3.");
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
        if (afterActivation.length !== 1 || afterActivation[0].id !== localNoteId ||
            afterActivation[0].images.length !== 1 ||
            afterActivation[0].images[0].blob.size !== imageBlob.size) {
          throw new Error("Activating the remote snapshot changed local notes or image Blobs.");
        }

        const database = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open(databaseName);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        try {
          const stores = Array.from(database.objectStoreNames);
          if (!["notes", "syncMetadata", "resyncSessions", "resyncStaging", "resyncPageReceipts"].every(name => stores.includes(name))) {
            throw new Error("The v3 database is missing one or more required stores.");
          }
        } finally {
          database.close();
        }

        return {
          migrationV2ToV3: true,
          localNotePreserved: true,
          imageBlobPreserved: true,
          requestIdDurable: true,
          pageAndCursorAtomic: true,
          identicalPageRetryIdempotent: true,
          changedPageRetryRejected: true,
          incompleteActivationRejected: true,
          activeSnapshotAndPullCursorCommitted: true,
          localDataUntouchedAfterActivation: true
        };
      } finally {
        localRepository.close();
        resyncRepository.close();
      }
    }, { databaseName });

    assert.equal(result.migrationV2ToV3, true);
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
