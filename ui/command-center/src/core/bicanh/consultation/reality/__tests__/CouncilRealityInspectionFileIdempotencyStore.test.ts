import { mkdtemp, readFile, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import type { BrowserRealityProofArtifact } from "../../../evidence/artifact/BrowserRealityProofArtifactContract";
import {
  CouncilRealityInspectionFileIdempotencyStore,
  CouncilRealityInspectionIdempotencyError,
} from "../CouncilRealityInspectionFileIdempotencyStore";

const encryptionKeyHex = "a".repeat(64);
const operationId = "b".repeat(64);
const temporaryDirectories: string[] = [];

async function createStore(
  directory?: string,
  key = encryptionKeyHex,
) {
  const storageDirectory = directory ??
    await mkdtemp(join(tmpdir(), "mysticos-reality-idempotency-"));
  if (!directory) temporaryDirectories.push(storageDirectory);
  return new CouncilRealityInspectionFileIdempotencyStore({
    directory: storageDirectory,
    encryptionKeyHex: key,
  });
}

function createArtifact(): BrowserRealityProofArtifact {
  return {
    kind: "BROWSER_REALITY_PROOF_ARTIFACT",
    version: "1.0",
    proofId: "DURABLE-REALITY-RESULT-001",
    valid: true,
    source: "REAL_BROWSER_SCREENSHOT",
    url: "https://private.example.test/account",
    title: "Private Account Dashboard",
    capturedAt: "2026-11-08T00:00:00.000Z",
    content: {
      visibleText: "PRIVATE_VISIBLE_TEXT_MUST_BE_ENCRYPTED",
      headings: ["Private heading"],
      counts: { headings: 1, interactive: 2, totalElements: 10 },
    },
    viewport: { width: 1280, height: 720 },
    realityState: "OBSERVED",
    confidence: "HIGH",
    signals: ["EVIDENCE_AVAILABLE"],
    proof: {
      screenshotPresent: true,
      pngSignatureValid: true,
      viewportValid: true,
      browserRealityReachable: true,
      evidenceAccepted: true,
    },
  };
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) =>
      rm(directory, { recursive: true, force: true }),
    ),
  );
});

describe("CouncilRealityInspectionFileIdempotencyStore", () => {
  it("returns the same committed artifact after a new store instance is created", async () => {
    const firstStore = await createStore();
    const artifact = createArtifact();
    const firstProducer = async () => artifact;

    const first = await firstStore.execute(operationId, firstProducer);
    expect(first).toEqual({ artifact, replayed: false });

    const restartedStore = await createStore(temporaryDirectories.at(-1)!);
    const producerAfterRestart = async () => {
      throw new Error("A committed operation must never capture again.");
    };
    const replay = await restartedStore.execute(operationId, producerAfterRestart);

    expect(replay).toEqual({ artifact, replayed: true });
  });

  it("encrypts URL, title, visible text, and artifact payload at rest", async () => {
    const store = await createStore();
    const artifact = createArtifact();
    await store.execute(operationId, async () => artifact);

    const directory = temporaryDirectories.at(-1)!;
    const [recordName] = await readdir(directory);
    const persisted = await readFile(join(directory, recordName), "utf8");

    expect(persisted).not.toContain(artifact.url);
    expect(persisted).not.toContain(artifact.title);
    expect(persisted).not.toContain("PRIVATE_VISIBLE_TEXT_MUST_BE_ENCRYPTED");
    expect(persisted).toContain(operationId);
    expect(persisted).toContain("aes-256-gcm");
  });

  it("does not run a second producer while the same operation is in progress", async () => {
    const store = await createStore();
    const competingStore = await createStore(temporaryDirectories.at(-1)!);
    const artifact = createArtifact();
    let releaseProducer!: () => void;
    let markStarted!: () => void;
    const started = new Promise<void>((resolve) => { markStarted = resolve; });
    const blocked = new Promise<void>((resolve) => { releaseProducer = resolve; });

    const first = store.execute(operationId, async () => {
      markStarted();
      await blocked;
      return artifact;
    });
    await started;

    const duplicateProducer = async () => {
      throw new Error("Duplicate producer must not run.");
    };
    await expect(competingStore.execute(operationId, duplicateProducer)).rejects.toMatchObject({
      code: "COUNCIL_REALITY_OPERATION_OUTCOME_UNKNOWN",
    });

    releaseProducer();
    await expect(first).resolves.toMatchObject({ artifact, replayed: false });
    await expect(competingStore.execute(operationId, duplicateProducer)).resolves.toMatchObject({
      artifact,
      replayed: true,
    });
  });

  it("keeps an uncertain operation reserved after producer failure and refuses recapture", async () => {
    const store = await createStore();
    let attempts = 0;
    await expect(
      store.execute(operationId, async () => {
        attempts += 1;
        throw new Error("process failed after external capture may have occurred");
      }),
    ).rejects.toThrow("process failed after external capture may have occurred");

    await expect(
      store.execute(operationId, async () => {
        attempts += 1;
        return createArtifact();
      }),
    ).rejects.toBeInstanceOf(CouncilRealityInspectionIdempotencyError);

    expect(attempts).toBe(1);
  });

  it("fails closed when the encryption key changes after restart", async () => {
    const store = await createStore();
    await store.execute(operationId, async () => createArtifact());

    const wrongKeyStore = await createStore(
      temporaryDirectories.at(-1)!,
      "c".repeat(64),
    );
    await expect(
      wrongKeyStore.execute(operationId, async () => createArtifact()),
    ).rejects.toMatchObject({
      code: "COUNCIL_REALITY_IDEMPOTENCY_STORE_CORRUPT",
    });
  });

  it("reports NOT_FOUND without creating an operation reservation", async () => {
    const store = await createStore();

    await expect(store.getStatus(operationId)).resolves.toEqual({
      status: "NOT_FOUND",
    });
    expect(await readdir(temporaryDirectories.at(-1)!)).toEqual([]);
  });

  it("does not create a missing storage directory during status inspection", async () => {
    const parent = await mkdtemp(join(tmpdir(), "mysticos-reality-status-"));
    temporaryDirectories.push(parent);
    const missingDirectory = join(parent, "not-created");
    const store = new CouncilRealityInspectionFileIdempotencyStore({
      directory: missingDirectory,
      encryptionKeyHex,
    });

    await expect(store.getStatus(operationId)).resolves.toEqual({
      status: "NOT_FOUND",
    });
    await expect(stat(missingDirectory)).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("reports IN_PROGRESS without reclaiming or changing the reservation", async () => {
    const store = await createStore();
    let releaseProducer!: () => void;
    let markStarted!: () => void;
    const started = new Promise<void>((resolve) => { markStarted = resolve; });
    const blocked = new Promise<void>((resolve) => { releaseProducer = resolve; });

    const pending = store.execute(operationId, async () => {
      markStarted();
      await blocked;
      return createArtifact();
    });
    await started;

    const status = await store.getStatus(operationId);
    expect(status.status).toBe("IN_PROGRESS");
    if (status.status === "IN_PROGRESS") {
      expect(Number.isFinite(Date.parse(status.createdAt))).toBe(true);
    }

    releaseProducer();
    await pending;
    await expect(store.getStatus(operationId)).resolves.toMatchObject({
      status: "COMPLETED",
    });
  });

  it("reports COMPLETED timestamps without exposing the stored artifact", async () => {
    const store = await createStore();
    await store.execute(operationId, async () => createArtifact());

    const status = await store.getStatus(operationId);
    expect(status.status).toBe("COMPLETED");
    if (status.status === "COMPLETED") {
      expect(Number.isFinite(Date.parse(status.createdAt))).toBe(true);
      expect(Number.isFinite(Date.parse(status.completedAt))).toBe(true);
      expect(status).not.toHaveProperty("artifact");
      expect(status).not.toHaveProperty("url");
    }
  });

  it("rejects status inspection when the encryption key changes", async () => {
    const store = await createStore();
    await store.execute(operationId, async () => createArtifact());

    const wrongKeyStore = await createStore(
      temporaryDirectories.at(-1)!,
      "c".repeat(64),
    );
    await expect(wrongKeyStore.getStatus(operationId)).rejects.toMatchObject({
      code: "COUNCIL_REALITY_IDEMPOTENCY_STORE_CORRUPT",
    });
  });

  it("rejects malformed operation identities during status inspection", async () => {
    const store = await createStore();
    await expect(store.getStatus("not-a-hash")).rejects.toThrow(
      "Reality Inspection operation identity must be a SHA-256 hex digest.",
    );
  });

  it("rejects malformed operation identities before touching storage", async () => {
    const store = await createStore();
    await expect(
      store.execute("not-a-hash", async () => createArtifact()),
    ).rejects.toThrow("Reality Inspection operation identity must be a SHA-256 hex digest.");
  });
});
