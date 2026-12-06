import {
  createHash,
  createPublicKey,
  sign,
  verify,
  type KeyObject,
} from "node:crypto";

const HASH_PATTERN = /^[a-f0-9]{64}$/;
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const DOMAIN = "mystic-lottery-independent-recovery-anchor-v1";

export interface LotteryEvidenceCaptureIndependentRecoveryAnchorStatement {
  readonly schemaVersion: 1;
  readonly domain: typeof DOMAIN;
  readonly anchorSequence: number;
  readonly previousAnchorDigest: string | null;
  readonly auditEventSequence: number;
  readonly auditHeadHash: string;
  readonly archiveSequence: number;
  readonly archiveHeadCheckpointDigest: string | null;
  readonly checkpointSequence: number;
  readonly checkpointDigest: string | null;
  readonly issuedAt: string;
  readonly keyId: string;
  readonly keyVersion: number;
  readonly signature: string;
}

export interface LotteryEvidenceCaptureIndependentRecoveryAnchorUnsignedStatement {
  readonly schemaVersion: 1;
  readonly domain: typeof DOMAIN;
  readonly anchorSequence: number;
  readonly previousAnchorDigest: string | null;
  readonly auditEventSequence: number;
  readonly auditHeadHash: string;
  readonly archiveSequence: number;
  readonly archiveHeadCheckpointDigest: string | null;
  readonly checkpointSequence: number;
  readonly checkpointDigest: string | null;
  readonly issuedAt: string;
  readonly keyId: string;
  readonly keyVersion: number;
}

export interface LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver {
  resolve(
    keyId: string,
    keyVersion: number,
  ): Promise<{
    readonly publicKey: KeyObject;
    readonly status: "trusted" | "revoked";
  } | null>;
}

function canonicalJson(value: unknown): string {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value))
      throw new Error("Anchor contains a non-safe integer");
    return JSON.stringify(value);
  }
  if (Array.isArray(value))
    return "[" + value.map(canonicalJson).join(",") + "]";
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, item]) => item !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return (
      "{" +
      entries
        .map(([key, item]) => JSON.stringify(key) + ":" + canonicalJson(item))
        .join(",") +
      "}"
    );
  }
  throw new Error("Anchor contains a non-JSON value");
}

function unsignedPayload(
  value: LotteryEvidenceCaptureIndependentRecoveryAnchorUnsignedStatement,
): string {
  return canonicalJson(value);
}

function unsignedFromStatement(
  statement: LotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
): LotteryEvidenceCaptureIndependentRecoveryAnchorUnsignedStatement {
  const { signature, ...unsigned } = statement;
  void signature;
  return unsigned;
}

function isExactObject(
  value: unknown,
  keys: readonly string[],
): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const actual = Object.keys(value as Record<string, unknown>).sort();
  const expected = [...keys].sort();
  return (
    actual.length === expected.length &&
    actual.every((key, i) => key === expected[i])
  );
}

const UNSIGNED_KEYS = [
  "schemaVersion",
  "domain",
  "anchorSequence",
  "previousAnchorDigest",
  "auditEventSequence",
  "auditHeadHash",
  "archiveSequence",
  "archiveHeadCheckpointDigest",
  "checkpointSequence",
  "checkpointDigest",
  "issuedAt",
  "keyId",
  "keyVersion",
] as const;

function validateUnsigned(
  value: LotteryEvidenceCaptureIndependentRecoveryAnchorUnsignedStatement,
): void {
  if (!isExactObject(value, UNSIGNED_KEYS))
    throw new Error("Anchor unsigned fields are malformed");
  if (value.schemaVersion !== 1 || value.domain !== DOMAIN)
    throw new Error("Unsupported anchor schema or domain");
  if (!Number.isSafeInteger(value.anchorSequence) || value.anchorSequence < 1) {
    throw new Error("Anchor sequence must be a positive safe integer");
  }
  if (
    value.previousAnchorDigest !== null &&
    !HASH_PATTERN.test(value.previousAnchorDigest)
  ) {
    throw new Error("Previous anchor digest is malformed");
  }
  if (
    !Number.isSafeInteger(value.auditEventSequence) ||
    value.auditEventSequence < 0 ||
    !HASH_PATTERN.test(value.auditHeadHash)
  )
    throw new Error("Audit head is malformed");
  if (
    !Number.isSafeInteger(value.archiveSequence) ||
    value.archiveSequence < 0 ||
    !(
      value.archiveHeadCheckpointDigest === null ||
      HASH_PATTERN.test(value.archiveHeadCheckpointDigest)
    )
  ) {
    throw new Error("Archive head is malformed");
  }
  if (
    !Number.isSafeInteger(value.checkpointSequence) ||
    value.checkpointSequence < 0 ||
    !(
      value.checkpointDigest === null ||
      HASH_PATTERN.test(value.checkpointDigest)
    )
  ) {
    throw new Error("Checkpoint identity is malformed");
  }
  if (
    (value.archiveSequence === 0) !==
      (value.archiveHeadCheckpointDigest === null) ||
    (value.checkpointDigest === null && value.checkpointSequence !== 0)
  ) {
    throw new Error(
      "Empty archive or checkpoint genesis must be represented explicitly",
    );
  }
  if (
    value.archiveSequence === 0 &&
    (value.checkpointSequence !== 0 || value.checkpointDigest !== null)
  ) {
    throw new Error("An empty archive cannot reference a checkpoint");
  }
  if (
    !Number.isFinite(Date.parse(value.issuedAt)) ||
    new Date(value.issuedAt).toISOString() !== value.issuedAt
  ) {
    throw new Error("Anchor issuedAt must be a canonical ISO timestamp");
  }
  if (
    !ID_PATTERN.test(value.keyId) ||
    !Number.isSafeInteger(value.keyVersion) ||
    value.keyVersion < 1
  ) {
    throw new Error("Anchor signing key identity is malformed");
  }
  if (value.anchorSequence === 1 && value.previousAnchorDigest !== null) {
    throw new Error("Genesis anchor must not have a predecessor");
  }
  if (value.anchorSequence > 1 && value.previousAnchorDigest === null) {
    throw new Error("Non-genesis anchor requires a predecessor digest");
  }
}

export function serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
  statement: LotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
): string {
  if (!isExactObject(statement, [...UNSIGNED_KEYS, "signature"])) {
    throw new Error("Anchor fields are malformed");
  }
  const { signature, ...unsigned } = statement;
  validateUnsigned(unsigned);
  if (typeof signature !== "string" || signature.length === 0)
    throw new Error("Anchor signature is missing");
  return canonicalJson({ ...unsigned, signature });
}

export function createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(input: {
  readonly statement: LotteryEvidenceCaptureIndependentRecoveryAnchorUnsignedStatement;
  readonly privateKey: KeyObject;
}): LotteryEvidenceCaptureIndependentRecoveryAnchorStatement {
  validateUnsigned(input.statement);
  if (
    input.privateKey.type !== "private" ||
    input.privateKey.asymmetricKeyType !== "ed25519"
  ) {
    throw new Error(
      "Independent recovery anchor requires a dedicated Ed25519 private key",
    );
  }
  const signature = sign(
    null,
    Buffer.from(unsignedPayload(input.statement), "utf8"),
    input.privateKey,
  ).toString("base64");
  return Object.freeze({ ...input.statement, signature });
}

export function parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
  serialized: string,
): LotteryEvidenceCaptureIndependentRecoveryAnchorStatement {
  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new Error("Anchor is not valid JSON");
  }
  if (!isExactObject(parsed, [...UNSIGNED_KEYS, "signature"]))
    throw new Error("Anchor fields are malformed");
  const value =
    parsed as unknown as LotteryEvidenceCaptureIndependentRecoveryAnchorStatement;
  const { signature, ...unsigned } = value;
  validateUnsigned(unsigned);
  if (
    typeof signature !== "string" ||
    signature.length === 0 ||
    Buffer.from(signature, "base64").toString("base64") !== signature
  ) {
    throw new Error("Anchor signature encoding is malformed");
  }
  if (
    serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(value) !==
    serialized
  ) {
    throw new Error("Anchor JSON is not canonical");
  }
  return Object.freeze(value);
}

export function digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
  statement: LotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
): string {
  return createHash("sha256")
    .update(
      serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
        statement,
      ),
      "utf8",
    )
    .digest("hex");
}

export async function verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(input: {
  readonly statement: LotteryEvidenceCaptureIndependentRecoveryAnchorStatement;
  readonly trustedKeys: LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver;
}): Promise<{ readonly valid: boolean; readonly errors: readonly string[] }> {
  const errors: string[] = [];
  try {
    const serialized =
      serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
        input.statement,
      );
    const parsed =
      parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(serialized);
    const trusted = await input.trustedKeys.resolve(
      parsed.keyId,
      parsed.keyVersion,
    );
    if (!trusted) errors.push("anchor_signing_key_unknown");
    else if (trusted.status !== "trusted")
      errors.push("anchor_signing_key_revoked");
    else if (
      trusted.publicKey.type !== "public" ||
      trusted.publicKey.asymmetricKeyType !== "ed25519" ||
      !verify(
        null,
        Buffer.from(unsignedPayload(unsignedFromStatement(parsed)), "utf8"),
        trusted.publicKey,
        Buffer.from(parsed.signature, "base64"),
      )
    ) {
      errors.push("anchor_signature_invalid");
    }
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "anchor_invalid");
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Proves that the anchor signing identity and key material are distinct from
 * the archive/checkpoint signing identity. This is a local configuration
 * guard, not proof that the private key is stored in a separate trust domain.
 */
export function assertLotteryEvidenceCaptureIndependentRecoveryAnchorKeySeparation(input: {
  readonly anchorKeyId: string;
  readonly anchorKeyVersion: number;
  readonly anchorPrivateKey: KeyObject;
  readonly archiveKeyId: string;
  readonly archiveKeyVersion: number;
  readonly archivePublicKey: KeyObject;
}): void {
  if (
    !ID_PATTERN.test(input.anchorKeyId) ||
    !Number.isSafeInteger(input.anchorKeyVersion) ||
    input.anchorKeyVersion < 1 ||
    !ID_PATTERN.test(input.archiveKeyId) ||
    !Number.isSafeInteger(input.archiveKeyVersion) ||
    input.archiveKeyVersion < 1
  ) {
    throw new Error("Signing key identity is malformed");
  }
  if (
    input.anchorPrivateKey.type !== "private" ||
    input.anchorPrivateKey.asymmetricKeyType !== "ed25519" ||
    input.archivePublicKey.type !== "public" ||
    input.archivePublicKey.asymmetricKeyType !== "ed25519"
  ) {
    throw new Error(
      "Anchor and archive signing identities must use Ed25519 keys",
    );
  }
  if (
    input.anchorKeyId === input.archiveKeyId &&
    input.anchorKeyVersion === input.archiveKeyVersion
  ) {
    throw new Error(
      "Independent recovery anchor key identity must differ from archive key identity",
    );
  }
  const anchorPublicDer = createPublicKey(input.anchorPrivateKey).export({
    format: "der",
    type: "spki",
  });
  const archivePublicDer = input.archivePublicKey.export({
    format: "der",
    type: "spki",
  });
  if (anchorPublicDer.equals(archivePublicDer)) {
    throw new Error(
      "Independent recovery anchor key material must differ from archive key material",
    );
  }
}

export interface LotteryEvidenceCaptureIndependentRecoveryAnchorHead {
  readonly anchorSequence: number;
  readonly anchorDigest: string;
  readonly canonicalStatement: string;
}

export interface LotteryEvidenceCaptureIndependentRecoveryAnchorCompareAndAppendInput {
  readonly expectedPreviousSequence: number;
  readonly expectedPreviousDigest: string | null;
  readonly canonicalStatement: string;
}

/**
 * Provider contract only. A conforming provider must enforce atomic CAS,
 * monotonic sequence, no same-sequence replacement, exact-byte idempotency,
 * durable readback and independently administered rollback resistance.
 * A local/in-memory implementation is a test double, never independent custody.
 */
export interface LotteryEvidenceCaptureIndependentRecoveryAnchorProvider {
  readLatest(): Promise<LotteryEvidenceCaptureIndependentRecoveryAnchorHead | null>;
  compareAndAppend(
    input: LotteryEvidenceCaptureIndependentRecoveryAnchorCompareAndAppendInput,
  ): Promise<{
    readonly disposition: "appended" | "already_committed";
    readonly head: LotteryEvidenceCaptureIndependentRecoveryAnchorHead;
  }>;
}

export async function verifyLotteryEvidenceCaptureIndependentRecoveryAnchorProviderReadback(input: {
  readonly provider: LotteryEvidenceCaptureIndependentRecoveryAnchorProvider;
  readonly expectedCanonicalStatement: string;
  readonly expectedDigest: string;
}): Promise<LotteryEvidenceCaptureIndependentRecoveryAnchorHead> {
  const head = await input.provider.readLatest();
  if (
    !head ||
    head.canonicalStatement !== input.expectedCanonicalStatement ||
    head.anchorDigest !== input.expectedDigest
  ) {
    throw new Error("Independent recovery anchor readback mismatch");
  }
  const parsed = parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
    head.canonicalStatement,
  );
  if (
    parsed.anchorSequence !== head.anchorSequence ||
    digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(parsed) !==
      head.anchorDigest
  ) {
    throw new Error("Independent recovery anchor head metadata mismatch");
  }
  return head;
}

/**
 * Deterministic in-memory CAS provider for synthetic tests only.
 * It is intentionally process-local and provides NO independent custody,
 * durability, WORM guarantee, or protection against process/state reset.
 */
export class InMemoryLotteryEvidenceCaptureIndependentRecoveryAnchorProvider implements LotteryEvidenceCaptureIndependentRecoveryAnchorProvider {
  private head: LotteryEvidenceCaptureIndependentRecoveryAnchorHead | null =
    null;

  async readLatest(): Promise<LotteryEvidenceCaptureIndependentRecoveryAnchorHead | null> {
    return this.head ? { ...this.head } : null;
  }

  async compareAndAppend(
    input: LotteryEvidenceCaptureIndependentRecoveryAnchorCompareAndAppendInput,
  ): Promise<{
    readonly disposition: "appended" | "already_committed";
    readonly head: LotteryEvidenceCaptureIndependentRecoveryAnchorHead;
  }> {
    if (
      !Number.isSafeInteger(input.expectedPreviousSequence) ||
      input.expectedPreviousSequence < 0
    ) {
      throw new Error("Expected previous anchor sequence is malformed");
    }
    if (
      input.expectedPreviousDigest !== null &&
      !HASH_PATTERN.test(input.expectedPreviousDigest)
    ) {
      throw new Error("Expected previous anchor digest is malformed");
    }

    const parsed =
      parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
        input.canonicalStatement,
      );
    const digest =
      digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(parsed);
    const candidate: LotteryEvidenceCaptureIndependentRecoveryAnchorHead = {
      anchorSequence: parsed.anchorSequence,
      anchorDigest: digest,
      canonicalStatement: input.canonicalStatement,
    };

    // Exact retry after an ambiguous successful commit is the only accepted
    // operation when the provider has already advanced beyond the caller's CAS base.
    if (
      this.head &&
      input.expectedPreviousSequence === parsed.anchorSequence - 1 &&
      input.expectedPreviousDigest === parsed.previousAnchorDigest &&
      this.head.anchorSequence === candidate.anchorSequence &&
      this.head.anchorDigest === candidate.anchorDigest &&
      this.head.canonicalStatement === candidate.canonicalStatement
    ) {
      return { disposition: "already_committed", head: { ...this.head } };
    }

    const currentSequence = this.head?.anchorSequence ?? 0;
    const currentDigest = this.head?.anchorDigest ?? null;
    if (
      currentSequence !== input.expectedPreviousSequence ||
      currentDigest !== input.expectedPreviousDigest
    ) {
      throw new Error(
        "Independent recovery anchor compare-and-append conflict",
      );
    }
    if (
      parsed.anchorSequence !== currentSequence + 1 ||
      parsed.previousAnchorDigest !== currentDigest
    ) {
      throw new Error(
        "Independent recovery anchor sequence or predecessor mismatch",
      );
    }

    // No await occurs between compare and mutation: atomic within this JS process.
    this.head = candidate;
    return { disposition: "appended", head: { ...candidate } };
  }
}
