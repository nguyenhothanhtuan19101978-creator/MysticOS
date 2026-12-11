import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  assertLotteryEvidenceCaptureIndependentRecoveryAnchorKeySeparation,
  InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider,
  verifyLotteryEvidenceCaptureIndependentRecoveryAnchorProviderReadback,
  createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorUnsignedStatement,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";

function fixture() {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const statement: LotteryEvidenceCaptureIndependentRecoveryAnchorUnsignedStatement =
    {
      schemaVersion: 1,
      domain: "mystic-lottery-independent-recovery-anchor-v1",
      anchorSequence: 1,
      previousAnchorDigest: null,
      auditEventSequence: 0,
      auditHeadHash: "0".repeat(64),
      archiveSequence: 1,
      archiveHeadCheckpointDigest: "a".repeat(64),
      checkpointSequence: 0,
      checkpointDigest: "b".repeat(64),
      issuedAt: "2026-12-05T00:00:00.000Z",
      keyId: "synthetic-anchor-key",
      keyVersion: 1,
    };
  const trustedKeys = {
    resolve: async (keyId: string, keyVersion: number) =>
      keyId === statement.keyId && keyVersion === statement.keyVersion
        ? { publicKey, status: "trusted" as const }
        : null,
  };
  return { privateKey, publicKey, statement, trustedKeys };
}

describe("LotteryEvidenceCaptureIndependentRecoveryAnchor", () => {
  it("signs, serializes, parses and verifies a canonical genesis statement", async () => {
    const { privateKey, statement, trustedKeys } = fixture();
    const signed =
      createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        statement,
        privateKey,
      });
    const bytes =
      serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(signed);
    expect(
      parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(bytes),
    ).toEqual(signed);
    await expect(
      verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        statement: signed,
        trustedKeys,
      }),
    ).resolves.toEqual({ valid: true, errors: [] });
    expect(
      digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(signed),
    ).toMatch(/^[a-f0-9]{64}$/);
  });

  it("rejects tampered payloads and unknown signing keys", async () => {
    const { privateKey, statement, trustedKeys } = fixture();
    const signed =
      createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        statement,
        privateKey,
      });
    const tampered = { ...signed, auditEventSequence: 9 };
    await expect(
      verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        statement: tampered,
        trustedKeys,
      }),
    ).resolves.toMatchObject({
      valid: false,
      errors: ["anchor_signature_invalid"],
    });
    await expect(
      verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        statement: signed,
        trustedKeys: { resolve: async () => null },
      }),
    ).resolves.toMatchObject({
      valid: false,
      errors: ["anchor_signing_key_unknown"],
    });
  });

  it("rejects revoked keys and malformed or non-canonical bytes", async () => {
    const { privateKey, publicKey, statement } = fixture();
    const signed =
      createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        statement,
        privateKey,
      });
    await expect(
      verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        statement: signed,
        trustedKeys: {
          resolve: async () => ({ publicKey, status: "revoked" as const }),
        },
      }),
    ).resolves.toMatchObject({
      valid: false,
      errors: ["anchor_signing_key_revoked"],
    });
    const bytes =
      serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(signed);
    expect(() =>
      parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
        " " + bytes,
      ),
    ).toThrow("not canonical");
    expect(() =>
      parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
        JSON.stringify({ ...JSON.parse(bytes), unexpected: true }),
      ),
    ).toThrow("fields are malformed");
  });

  it("requires predecessor binding for non-genesis anchors and canonical timestamps", () => {
    const { privateKey, statement } = fixture();
    expect(() =>
      createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        privateKey,
        statement: { ...statement, anchorSequence: 2 },
      }),
    ).toThrow("requires a predecessor");
    expect(() =>
      createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        privateKey,
        statement: { ...statement, issuedAt: "yesterday" },
      }),
    ).toThrow("canonical ISO timestamp");
  });
});

describe("InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider", () => {
  it("appends genesis, supports exact-byte retry and verifies exact readback", async () => {
    const { privateKey, statement } = fixture();
    const provider =
      new InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider();
    const genesis =
      createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        statement,
        privateKey,
      });
    const canonicalStatement =
      serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
        genesis,
      );
    const digest =
      digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(genesis);
    const input = {
      expectedPreviousSequence: 0,
      expectedPreviousDigest: null,
      canonicalStatement,
    };

    const first = await provider.compareAndAppend(input);
    expect(first.disposition).toBe("appended");
    expect(first.head.anchorSequence).toBe(1);
    const retry = await provider.compareAndAppend(input);
    expect(retry.disposition).toBe("already_committed");
    await expect(
      provider.compareAndAppend({
        ...input,
        expectedPreviousSequence: 7,
        expectedPreviousDigest: "f".repeat(64),
      }),
    ).rejects.toThrow("compare-and-append conflict");
    await expect(
      verifyLotteryEvidenceCaptureIndependentRecoveryAnchorProviderReadback({
        provider,
        expectedCanonicalStatement: canonicalStatement,
        expectedDigest: digest,
      }),
    ).resolves.toMatchObject({ anchorSequence: 1, anchorDigest: digest });
  });

  it("rejects stale compare bases and conflicting bytes at an occupied sequence", async () => {
    const { privateKey, statement } = fixture();
    const provider =
      new InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider();
    const genesis =
      createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        statement,
        privateKey,
      });
    const genesisBytes =
      serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
        genesis,
      );
    const genesisDigest =
      digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(genesis);
    await provider.compareAndAppend({
      expectedPreviousSequence: 0,
      expectedPreviousDigest: null,
      canonicalStatement: genesisBytes,
    });

    const nextUnsigned = {
      ...statement,
      anchorSequence: 2,
      previousAnchorDigest: genesisDigest,
      auditEventSequence: 1,
      auditHeadHash: "c".repeat(64),
    };
    const next = createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
      {
        statement: nextUnsigned,
        privateKey,
      },
    );
    const nextBytes =
      serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(next);
    await expect(
      provider.compareAndAppend({
        expectedPreviousSequence: 0,
        expectedPreviousDigest: null,
        canonicalStatement: nextBytes,
      }),
    ).rejects.toThrow("compare-and-append conflict");

    await provider.compareAndAppend({
      expectedPreviousSequence: 1,
      expectedPreviousDigest: genesisDigest,
      canonicalStatement: nextBytes,
    });

    const conflicting =
      createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        statement: { ...nextUnsigned, auditHeadHash: "d".repeat(64) },
        privateKey,
      });
    await expect(
      provider.compareAndAppend({
        expectedPreviousSequence: 1,
        expectedPreviousDigest: genesisDigest,
        canonicalStatement:
          serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
            conflicting,
          ),
      }),
    ).rejects.toThrow("compare-and-append conflict");
  });

  it("refuses provider rollback to an earlier committed sequence", async () => {
    const { privateKey, statement } = fixture();
    const provider =
      new InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider();
    const genesis =
      createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        statement,
        privateKey,
      });
    const genesisBytes =
      serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
        genesis,
      );
    const genesisDigest =
      digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(genesis);
    await provider.compareAndAppend({
      expectedPreviousSequence: 0,
      expectedPreviousDigest: null,
      canonicalStatement: genesisBytes,
    });

    const second =
      createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        privateKey,
        statement: {
          ...statement,
          anchorSequence: 2,
          previousAnchorDigest: genesisDigest,
          auditEventSequence: 1,
          auditHeadHash: "c".repeat(64),
        },
      });
    await provider.compareAndAppend({
      expectedPreviousSequence: 1,
      expectedPreviousDigest: genesisDigest,
      canonicalStatement:
        serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
          second,
        ),
    });

    await expect(
      provider.compareAndAppend({
        expectedPreviousSequence: 0,
        expectedPreviousDigest: null,
        canonicalStatement: genesisBytes,
      }),
    ).rejects.toThrow("compare-and-append conflict");
    await expect(provider.readLatest()).resolves.toMatchObject({
      anchorSequence: 2,
      anchorDigest:
        digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(second),
    });
  });

  it("rejects sequence gaps and predecessor mismatch", async () => {
    const { privateKey, statement } = fixture();
    const provider =
      new InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider();
    const gap = createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      statement: {
        ...statement,
        anchorSequence: 2,
        previousAnchorDigest: "e".repeat(64),
      },
      privateKey,
    });
    await expect(
      provider.compareAndAppend({
        expectedPreviousSequence: 0,
        expectedPreviousDigest: null,
        canonicalStatement:
          serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
            gap,
          ),
      }),
    ).rejects.toThrow("sequence or predecessor mismatch");
  });

  it("requires a distinct key identity and distinct public key material", () => {
    const { privateKey, publicKey, statement } = fixture();
    expect(() =>
      assertLotteryEvidenceCaptureIndependentRecoveryAnchorKeySeparation({
        anchorKeyId: statement.keyId,
        anchorKeyVersion: statement.keyVersion,
        anchorPrivateKey: privateKey,
        archiveKeyId: statement.keyId,
        archiveKeyVersion: statement.keyVersion,
        archivePublicKey: publicKey,
      }),
    ).toThrow("identity must differ");
    expect(() =>
      assertLotteryEvidenceCaptureIndependentRecoveryAnchorKeySeparation({
        anchorKeyId: "anchor-key",
        anchorKeyVersion: 1,
        anchorPrivateKey: privateKey,
        archiveKeyId: "archive-key",
        archiveKeyVersion: 1,
        archivePublicKey: publicKey,
      }),
    ).toThrow("key material must differ");
  });
});

it("represents an empty archive and absent checkpoint explicitly at genesis", () => {
  const { privateKey, statement } = fixture();
  const genesis =
    createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      privateKey,
      statement: {
        ...statement,
        archiveSequence: 0,
        archiveHeadCheckpointDigest: null,
        checkpointSequence: 0,
        checkpointDigest: null,
      },
    });
  expect(
    parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
      serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
        genesis,
      ),
    ),
  ).toMatchObject({
    archiveSequence: 0,
    archiveHeadCheckpointDigest: null,
    checkpointSequence: 0,
    checkpointDigest: null,
  });
});

it("rejects extra runtime fields before signing", () => {
  const { privateKey, statement } = fixture();
  expect(() =>
    createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      privateKey,
      statement: {
        ...statement,
        unexpected: "not-allowed",
      } as unknown as LotteryEvidenceCaptureIndependentRecoveryAnchorUnsignedStatement,
    }),
  ).toThrow("unsigned fields are malformed");
});
