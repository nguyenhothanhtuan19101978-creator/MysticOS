import {
  existsSync,
  mkdtempSync,
  readdirSync,
  rmSync,
} from "node:fs";
import {
  tmpdir,
} from "node:os";

import {
  join,
} from "node:path";

import {
  afterEach,
  describe,
  expect,
  it,
} from "vitest";

import type {
  CouncilDailyWorkRequest,
} from "../../../bicanh/consultation/daily/CouncilDailyWorkContract";

import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";

import type {
  CouncilWorkContinuityRecord,
} from "../CouncilWorkContinuityContract";

import {
  FileCouncilWorkContinuityStore,
} from "../FileCouncilWorkContinuityStore";

import type {
  CouncilWorkContinuitySerializer,
} from "../CouncilWorkContinuitySerializerContract";

function createSecurityContext(): SecurityContext {
  const now = Date.now();

  return {
    contextId: "ctx-file-continuity-001",
    identity: {
      id: "council.member.file-continuity",
      type: "COUNCIL",
      name: "Council File Continuity",
      source: "TEST",
      verified: true,
      createdAt: now,
    },
    authentication: {
      status: "AUTHENTICATED",
      provider: "TEST",
      authenticatedAt: now,
    },
    session: {
      sessionId: "session-file-continuity-001",
      status: "ACTIVE",
      createdAt: now,
      lastActiveAt: now,
    },
    authorization: {
      capabilities: [
        "EVIDENCE_READ",
        "KNOWLEDGE_READ",
      ],
    },
    evidence: {
      verificationId: null,
      evidenceIds: [],
    },
    status: "VALID",
    createdAt: now,
    updatedAt: now,
  };
}

function createRecord(
  workId = "COUNCIL-FILE-CONTINUITY-001",
): CouncilWorkContinuityRecord {
  const request: CouncilDailyWorkRequest = {
    requester: "council.file.continuity.test",
    workId,
    objective: "Verify durable Council work continuity",
    question: "Can Council work survive process restart?",
    checkpoint: "A.2-CONTINUITY",
    resource: "test-resource",
    realityInspection: null,
    securityContext: createSecurityContext(),
  };

  return {
    workId,
    request,
    updatedAt: new Date().toISOString(),
  };
}

const temporaryDirectories: string[] = [];

function createStore() {
  const directory = mkdtempSync(
    join(tmpdir(), "mysticos-council-continuity-"),
  );

  temporaryDirectories.push(directory);

  return {
    directory,
    filePath: join(directory, "continuity.json"),
    store: new FileCouncilWorkContinuityStore(
      join(directory, "continuity.json"),
    ),
  };
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, {
      recursive: true,
      force: true,
    });
  }
});

describe("FileCouncilWorkContinuityStore", () => {
  it("persists a record so a new store instance can load it", async () => {
    const first = createStore();
    const record = createRecord();

    await first.store.save(record);

    const second = new FileCouncilWorkContinuityStore(
      first.filePath,
    );

    await expect(
      second.load(record.workId),
    ).resolves.toEqual(record);
  });

  it("returns the active continuity record", async () => {
    const { store } = createStore();
    const record = createRecord();

    await store.save(record);

    await expect(
      store.loadActive(),
    ).resolves.toEqual(record);
  });

  it("returns null when the requested workId is not active", async () => {
    const { store } = createStore();

    await store.save(
      createRecord("COUNCIL-FILE-CONTINUITY-002"),
    );

    await expect(
      store.load("COUNCIL-FILE-CONTINUITY-999"),
    ).resolves.toBeNull();
  });

  it("clears the active record", async () => {
    const { store, filePath } = createStore();
    const record = createRecord();

    await store.save(record);
    expect(existsSync(filePath)).toBe(true);

    await store.clear(record.workId);

    await expect(
      store.loadActive(),
    ).resolves.toBeNull();
  });
   it("preserves the existing record when serialization of a replacement fails", async () => {
  const { store, filePath } = createStore();

  const original = createRecord(
    "COUNCIL-FILE-CONTINUITY-ORIGINAL",
  );

  await store.save(original);

  const failingSerializer: CouncilWorkContinuitySerializer = {
    serialize() {
      throw new Error(
        "CONTINUITY_SERIALIZATION_FAILED",
      );
    },

    deserialize(serialized) {
      throw new Error(
        `UNUSED_DESERIALIZE:${serialized}`,
      );
    },
  };

  const failingStore =
    new FileCouncilWorkContinuityStore(
      filePath,
      failingSerializer,
    );

  await expect(
    failingStore.save(
      createRecord(
        "COUNCIL-FILE-CONTINUITY-REPLACEMENT",
      ),
    ),
  ).rejects.toThrow(
    "CONTINUITY_SERIALIZATION_FAILED",
  );

  const recoveredStore =
    new FileCouncilWorkContinuityStore(
      filePath,
    );

  await expect(
    recoveredStore.loadActive(),
  ).resolves.toEqual(original);
});
it("does not leave a temporary file after a successful save", async () => {
  const { store, directory } = createStore();

  await store.save(createRecord());

  expect(
    readdirSync(directory),
  ).toEqual(["continuity.json"]);
});
  it("returns null when no continuity file exists", async () => {
    const { store } = createStore();

    await expect(
      store.loadActive(),
    ).resolves.toBeNull();
  });
});
