import {
  mkdtemp,
  mkdir,
  readFile,
  rm,
  symlink,
  writeFile,
  chmod,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { hashFounderSecret } from "./FounderSecretVerifier.js";
import {
  FileFounderCredentialStore,
  type FounderCredentialRecord,
} from "./FileFounderCredentialStore.js";

const SECRET = "a-strong-founder-secret";
let verifier = "";
let temporaryRoots: string[] = [];

function makeRecord(
  overrides: Partial<FounderCredentialRecord> = {},
): FounderCredentialRecord {
  return {
    schemaVersion: 1,
    founderId: "FOUNDER-001",
    verifier,
    deviceFingerprint: "DEVICE-001",
    createdAt: 1_800_000_000_000,
    ...overrides,
  };
}

async function createStore(): Promise<{
  root: string;
  filePath: string;
  store: FileFounderCredentialStore;
}> {
  const root = await mkdtemp(join(tmpdir(), "mysticos-founder-auth-"));
  temporaryRoots.push(root);
  const filePath = join(root, "private", "founder-credential.json");
  return {
    root,
    filePath,
    store: new FileFounderCredentialStore({ filePath }),
  };
}

beforeAll(async () => {
  verifier = await hashFounderSecret(SECRET);
});

afterEach(async () => {
  await Promise.all(
    temporaryRoots.map((root) => rm(root, { recursive: true, force: true })),
  );
  temporaryRoots = [];
});

describe("FileFounderCredentialStore", () => {
  it("returns null when no credential directory or record exists", async () => {
    const { store } = await createStore();
    await expect(store.load()).resolves.toBeNull();
  });

  it(
    "persists and reloads a verifier without storing the plaintext secret",
    async () => {
      const { filePath, store } = await createStore();
      const record = makeRecord();

      await store.provision(record);

      await expect(store.load()).resolves.toEqual(record);
      const persisted = await readFile(filePath, "utf8");
      expect(persisted).not.toContain(SECRET);
      expect(persisted).toContain(verifier);
    },
  );

  it("refuses to overwrite an existing Founder credential", async () => {
    const { store } = await createStore();
    await store.provision(makeRecord());

    await expect(
      store.provision(makeRecord({ founderId: "FOUNDER-002" })),
    ).rejects.toThrow("already provisioned");
    await expect(store.load()).resolves.toMatchObject({
      founderId: "FOUNDER-001",
    });
  });

  it(
    "allows only one concurrent create-only provisioning operation",
    async () => {
      const { store, filePath } = await createStore();
      const otherStore = new FileFounderCredentialStore({ filePath });

      const results = await Promise.allSettled([
        store.provision(makeRecord()),
        otherStore.provision(makeRecord({ founderId: "FOUNDER-002" })),
      ]);

      expect(
        results.filter((result) => result.status === "fulfilled"),
      ).toHaveLength(1);
      expect(
        results.filter((result) => result.status === "rejected"),
      ).toHaveLength(1);
      await expect(store.load()).resolves.toMatchObject({
        schemaVersion: 1,
        verifier,
      });
    },
  );

  it(
    "fails closed when an exclusive writer lock already exists",
    async () => {
      const { filePath, store } = await createStore();
      const directory = join(filePath, "..");
      await mkdir(directory, { recursive: true, mode: 0o700 });
      await writeFile(`${filePath}.lock`, "operator-owned lock", {
        mode: 0o600,
      });

      await expect(store.provision(makeRecord())).rejects.toThrow(
        "inspect the lock before recovery",
      );
    },
  );

  it(
    "rejects malformed JSON instead of silently treating it as absent",
    async () => {
      const { filePath, store } = await createStore();
      await mkdir(join(filePath, ".."), { recursive: true, mode: 0o700 });
      await writeFile(filePath, "{not-json", { mode: 0o600 });

      await expect(store.load()).rejects.toThrow("malformed");
    },
  );

  it("rejects unknown schema fields", async () => {
    const { filePath, store } = await createStore();
    await mkdir(join(filePath, ".."), { recursive: true, mode: 0o700 });
    await writeFile(
      filePath,
      JSON.stringify({
        ...makeRecord(),
        legacySecretHash: "739064462",
      }),
      { mode: 0o600 },
    );

    await expect(store.load()).rejects.toThrow("schema validation");
  });

  it(
    "rejects a legacy 32-bit hash even when the record schema is otherwise valid",
    async () => {
      const { filePath, store } = await createStore();
      await mkdir(join(filePath, ".."), { recursive: true, mode: 0o700 });
      await writeFile(
        filePath,
        JSON.stringify(makeRecord({ verifier: "739064462" })),
        { mode: 0o600 },
      );

      await expect(store.load()).rejects.toThrow("schema validation");
    },
  );

  it.runIf(process.platform !== "win32")(
    "rejects a credential path that resolves to a symbolic link",
    async () => {
      const { root, filePath, store } = await createStore();
      const directory = join(filePath, "..");
      await mkdir(directory, { recursive: true });
      const targetPath = join(root, "outside.json");
      await writeFile(targetPath, JSON.stringify(makeRecord()), {
        mode: 0o600,
      });
      await symlink(targetPath, filePath);

      await expect(store.load()).rejects.toBeDefined();
    },
  );

  it.runIf(process.platform !== "win32")(
    "rejects a credential directory with group or world permissions",
    async () => {
      const { filePath, store } = await createStore();
      const directory = join(filePath, "..");
      await mkdir(directory, { recursive: true, mode: 0o700 });
      await chmod(directory, 0o755);

      await expect(store.load()).rejects.toThrow(
        "permissions must be private",
      );
    },
  );

  it("rejects non-absolute credential paths at construction", () => {
    expect(
      () => new FileFounderCredentialStore({ filePath: "credentials.json" }),
    ).toThrow("must be absolute");
  });
});
