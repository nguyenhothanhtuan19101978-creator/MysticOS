import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import type {
  CouncilWorkContinuityRecord,
} from "../CouncilWorkContinuityContract";
import { FileCouncilWorkContinuityStore } from "../FileCouncilWorkContinuityStore";
import type {
  CouncilWorkContinuitySerializer,
} from "../CouncilWorkContinuitySerializerContract";

function createRecord(
  workId = "COUNCIL-FILE-CONTINUITY-001",
): CouncilWorkContinuityRecord {
  return {
    workId,
    request: {
      requester: "council.file.continuity.test",
      workId,
      objective: "Verify durable Council work continuity",
      question: "Can Council work survive process restart?",
      checkpoint: "A.2-CONTINUITY",
      resource: "test-resource",
      realityInspection: null,
    },
    updatedAt: new Date().toISOString(),
  };
}

const temporaryDirectories: string[] = [];

function createStore() {
  const directory = mkdtempSync(
    join(tmpdir(), "mysticos-council-continuity-"),
  );
  temporaryDirectories.push(directory);

  const filePath = join(directory, "continuity.json");
  return {
    directory,
    filePath,
    store: new FileCouncilWorkContinuityStore(filePath),
  };
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("FileCouncilWorkContinuityStore", () => {
  it("persists a record so a new store instance can load it", async () => {
    const first = createStore();
    const record = createRecord();

    await first.store.save(record);

    const second = new FileCouncilWorkContinuityStore(first.filePath);
    await expect(second.load(record.workId)).resolves.toEqual(record);
  });

  it("returns the active continuity record", async () => {
    const { store } = createStore();
    const record = createRecord();

    await store.save(record);

    await expect(store.loadActive()).resolves.toEqual(record);
  });

  it("returns null when the requested workId is not active", async () => {
    const { store } = createStore();
    await store.save(createRecord("COUNCIL-FILE-CONTINUITY-002"));

    await expect(store.load("COUNCIL-FILE-CONTINUITY-999")).resolves.toBeNull();
  });

  it("clears the active record", async () => {
    const { store, filePath } = createStore();
    const record = createRecord();

    await store.save(record);
    expect(existsSync(filePath)).toBe(true);

    await store.clear(record.workId);

    await expect(store.loadActive()).resolves.toBeNull();
  });

  it("preserves the existing record when serialization of a replacement fails", async () => {
    const { store, filePath } = createStore();
    const original = createRecord("COUNCIL-FILE-CONTINUITY-ORIGINAL");
    await store.save(original);

    const failingSerializer: CouncilWorkContinuitySerializer = {
      serialize() {
        throw new Error("CONTINUITY_SERIALIZATION_FAILED");
      },
      deserialize(serialized) {
        throw new Error(`UNUSED_DESERIALIZE:${serialized}`);
      },
    };

    const failingStore = new FileCouncilWorkContinuityStore(
      filePath,
      failingSerializer,
    );

    await expect(
      failingStore.save(createRecord("COUNCIL-FILE-CONTINUITY-REPLACEMENT")),
    ).rejects.toThrow("CONTINUITY_SERIALIZATION_FAILED");

    const recoveredStore = new FileCouncilWorkContinuityStore(filePath);
    await expect(recoveredStore.loadActive()).resolves.toEqual(original);
  });

  it("does not write request-scoped SecurityContext to disk", async () => {
    const { store, filePath } = createStore();
    const record = createRecord();

    const unsafeRecord = {
      ...record,
      request: {
        ...record.request,
        securityContext: {
          status: "VALID",
          authentication: { status: "AUTHENTICATED" },
          session: { status: "ACTIVE" },
        },
      },
    } as unknown as CouncilWorkContinuityRecord;

    await expect(store.save(unsafeRecord)).rejects.toThrow(
      "COUNCIL_WORK_CONTINUITY_INVALID_RECORD",
    );
    expect(existsSync(filePath)).toBe(false);
  });

  it("does not leave a temporary file after a successful save", async () => {
    const { store, directory } = createStore();

    await store.save(createRecord());

    expect(readdirSync(directory)).toEqual(["continuity.json"]);
    expect(readFileSync(join(directory, "continuity.json"), "utf8"))
      .not.toContain("securityContext");
  });

  it("returns null when no continuity file exists", async () => {
    const { store } = createStore();

    await expect(store.loadActive()).resolves.toBeNull();
  });
});
