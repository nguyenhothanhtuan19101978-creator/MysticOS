import { createHash, randomUUID } from "node:crypto";
import { createConnection, type Socket } from "node:net";
import type { LotteryEvidenceCaptureImmutableStore } from "./LotteryEvidenceCaptureWorker.js";
import {
  assertLotteryEvidenceCaptureQuiescenceDependencyGraph,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";

const PIPE_PATH_PATTERN =
  /^\\\\\.\\pipe\\MysticOS\.LotteryEvidenceCapture\.Publication\.v1\.[A-Za-z0-9-]{16,64}$/;
const KEY_PATTERN = /^sha256\/([a-f0-9]{2})\/([a-f0-9]{64})$/;
const MAX_OBJECT_BYTES = 64 * 1024 * 1024;
const MAX_RESPONSE_FRAME_BYTES = 8 * 1024;

export interface WindowsObjectPublicationPipeClientOptions {
  readonly pipePath: string;
  readonly maximumObjectBytes?: number;
  readonly timeoutMs?: number;
  /** Test seam; production always uses the OS named-pipe client. */
  readonly connectSocket?: (pipePath: string) => Socket;
}

interface PublicationRequest {
  readonly protocolVersion: 1;
  readonly requestId: string;
  readonly type: "object.publish";
  readonly key: string;
  readonly contentHash: string;
  readonly bytesBase64: string;
}

export interface WindowsObjectPublicationDurabilityCapabilities {
  readonly platform: NodeJS.Platform;
  readonly fileContentSync: "file-handle-sync";
  readonly atomicNoOverwritePublication: "same-directory-no-overwrite-rename";
  readonly directoryEntrySync: "not-provided";
  readonly hostPowerLossDurability: "not-proven";
}

function exactKeys(
  value: Record<string, unknown>,
  expected: readonly string[],
): boolean {
  const actual = Object.keys(value).sort();
  const sortedExpected = [...expected].sort();
  return (
    actual.length === sortedExpected.length &&
    actual.every((key, index) => key === sortedExpected[index])
  );
}

export function createWindowsObjectPublicationRequest(
  input: {
    readonly key: string;
    readonly bytes: Uint8Array;
    readonly contentHash: string;
  },
  maximumObjectBytes = MAX_OBJECT_BYTES,
): { readonly requestId: string; readonly frame: Buffer } {
  if (
    !Number.isSafeInteger(maximumObjectBytes) ||
    maximumObjectBytes < 1 ||
    maximumObjectBytes > MAX_OBJECT_BYTES
  ) {
    throw new Error("PUBLICATION_MAXIMUM_OBJECT_BYTES_INVALID");
  }
  if (
    !ArrayBuffer.isView(input.bytes) ||
    input.bytes.BYTES_PER_ELEMENT !== 1 ||
    input.bytes.byteLength < 1 ||
    input.bytes.byteLength > maximumObjectBytes
  ) {
    throw new Error("PUBLICATION_PAYLOAD_SIZE_REJECTED");
  }

  const match = KEY_PATTERN.exec(input.key);
  if (!match || match[1] !== match[2].slice(0, 2)) {
    throw new Error("PUBLICATION_KEY_INVALID");
  }

  const bytes = Buffer.from(input.bytes);
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (input.contentHash !== "sha256:" + digest || match[2] !== digest) {
    throw new Error("PUBLICATION_HASH_MISMATCH");
  }

  const requestId = randomUUID();
  const request: PublicationRequest = {
    protocolVersion: 1,
    requestId,
    type: "object.publish",
    key: input.key,
    contentHash: input.contentHash,
    bytesBase64: bytes.toString("base64"),
  };
  const frame = Buffer.from(JSON.stringify(request) + "\n", "utf8");
  const maximumFrameBytes = Math.ceil(maximumObjectBytes / 3) * 4 + 4096;
  if (frame.byteLength > maximumFrameBytes) {
    throw new Error("PUBLICATION_FRAME_TOO_LARGE");
  }
  return { requestId, frame };
}

export function parseWindowsObjectPublicationResponse(
  frame: Uint8Array,
  requestId: string,
  expectedKey: string,
): string {
  if (frame.byteLength < 2 || frame.byteLength > MAX_RESPONSE_FRAME_BYTES) {
    throw new Error("PUBLICATION_RESPONSE_FRAME_SIZE_INVALID");
  }
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(frame);
  } catch {
    throw new Error("PUBLICATION_RESPONSE_UTF8_INVALID");
  }
  if (!text.endsWith("\n") || text.indexOf("\n") !== text.length - 1) {
    throw new Error("PUBLICATION_RESPONSE_FRAME_INVALID");
  }

  let value: unknown;
  try {
    value = JSON.parse(text.slice(0, -1)) as unknown;
  } catch {
    throw new Error("PUBLICATION_RESPONSE_JSON_INVALID");
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("PUBLICATION_RESPONSE_ENVELOPE_INVALID");
  }
  const response = value as Record<string, unknown>;
  if (
    response.protocolVersion !== 1 ||
    response.requestId !== requestId ||
    typeof response.ok !== "boolean"
  ) {
    throw new Error("PUBLICATION_RESPONSE_ENVELOPE_INVALID");
  }

  if (response.ok) {
    if (
      !exactKeys(response, [
        "protocolVersion",
        "requestId",
        "ok",
        "storageKey",
      ]) ||
      typeof response.storageKey !== "string" ||
      response.storageKey !== expectedKey
    ) {
      throw new Error("PUBLICATION_RESPONSE_STORAGE_KEY_MISMATCH");
    }
    return response.storageKey;
  }

  if (
    !exactKeys(response, ["protocolVersion", "requestId", "ok", "error"]) ||
    !response.error ||
    typeof response.error !== "object" ||
    Array.isArray(response.error)
  ) {
    throw new Error("PUBLICATION_RESPONSE_ENVELOPE_INVALID");
  }
  const error = response.error as Record<string, unknown>;
  if (
    !exactKeys(error, ["code"]) ||
    typeof error.code !== "string" ||
    !/^[A-Z0-9_]{1,80}$/.test(error.code)
  ) {
    throw new Error("PUBLICATION_RESPONSE_ERROR_INVALID");
  }
  throw new Error(error.code);
}

/**
 * Worker-side writer adapter. It has no filesystem publication fallback:
 * missing or invalid pipe configuration fails closed at construction.
 */
export class WindowsObjectPublicationPipeClient implements LotteryEvidenceCaptureImmutableStore {
  private readonly pipePath: string;
  private readonly maximumObjectBytes: number;
  private readonly timeoutMs: number;
  private readonly connectSocket: (pipePath: string) => Socket;
  private readonly coordinator: LotteryEvidenceCaptureQuiescenceCoordinatorDependency["coordinator"];

  constructor(
    options: WindowsObjectPublicationPipeClientOptions,
    dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
  ) {
    if (!options || !PIPE_PATH_PATTERN.test(options.pipePath)) {
      throw new Error("PUBLICATION_PIPE_PATH_INVALID");
    }
    const maximumObjectBytes = options.maximumObjectBytes ?? MAX_OBJECT_BYTES;
    const timeoutMs = options.timeoutMs ?? 30_000;
    if (
      !Number.isSafeInteger(maximumObjectBytes) ||
      maximumObjectBytes < 1 ||
      maximumObjectBytes > MAX_OBJECT_BYTES ||
      !Number.isSafeInteger(timeoutMs) ||
      timeoutMs < 1 ||
      timeoutMs > 10 * 60 * 1000
    ) {
      throw new Error("PUBLICATION_PIPE_LIMITS_INVALID");
    }

    this.pipePath = options.pipePath;
    this.maximumObjectBytes = maximumObjectBytes;
    this.timeoutMs = timeoutMs;
    this.connectSocket = options.connectSocket ?? createConnection;
    this.coordinator = assertLotteryEvidenceCaptureQuiescenceDependencyGraph([
      dependency,
    ]).coordinator;
  }

  getDurabilityCapabilities(): WindowsObjectPublicationDurabilityCapabilities {
    return Object.freeze({
      platform: process.platform,
      fileContentSync: "file-handle-sync",
      atomicNoOverwritePublication: "same-directory-no-overwrite-rename",
      directoryEntrySync: "not-provided",
      hostPowerLossDurability: "not-proven",
    });
  }

  async putIfAbsent(input: {
    readonly key: string;
    readonly bytes: Uint8Array;
    readonly contentHash: string;
  }): Promise<{ readonly storageKey: string }> {
    return this.coordinator.runParticipant("object.publish", async () => {
      const { requestId, frame } = createWindowsObjectPublicationRequest(
        input,
        this.maximumObjectBytes,
      );
      const socket = this.connectSocket(this.pipePath);
      socket.setTimeout(this.timeoutMs, () => {
        socket.destroy(new Error("PUBLICATION_PIPE_TIMEOUT"));
      });

      try {
        const responsePromise = readSingleResponseFrame(socket);
        void responsePromise.catch(() => undefined);
        const connectTimeout = setTimeout(
          () => socket.destroy(new Error("PUBLICATION_PIPE_CONNECT_TIMEOUT")),
          this.timeoutMs,
        );
        try {
          await new Promise<void>((resolve, reject) => {
            const onError = (error: Error) => reject(error);
            socket.once("error", onError);
            socket.once("connect", () => {
              socket.removeListener("error", onError);
              resolve();
            });
          });
        } finally {
          clearTimeout(connectTimeout);
        }
        socket.end(frame);
        const responseFrame = await responsePromise;
        return {
          storageKey: parseWindowsObjectPublicationResponse(
            responseFrame,
            requestId,
            input.key,
          ),
        };
      } finally {
        socket.destroy();
      }
    });
  }
}

function readSingleResponseFrame(socket: Socket): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    let pending = Buffer.alloc(0);
    const onData = (chunk: Buffer) => {
      pending = Buffer.concat([pending, chunk]);
      if (pending.byteLength > MAX_RESPONSE_FRAME_BYTES) {
        cleanup();
        reject(new Error("PUBLICATION_RESPONSE_FRAME_TOO_LARGE"));
        socket.destroy();
        return;
      }
      const newline = pending.indexOf(0x0a);
      if (newline < 0) return;
      if (newline !== pending.byteLength - 1) {
        cleanup();
        reject(new Error("PUBLICATION_RESPONSE_MULTIPLE_FRAMES"));
        socket.destroy();
        return;
      }
      cleanup();
      resolve(pending);
    };
    const onError = (error: Error) => {
      cleanup();
      reject(error);
    };
    const onEnd = () => {
      cleanup();
      reject(new Error("PUBLICATION_RESPONSE_TRUNCATED"));
    };
    const cleanup = () => {
      socket.removeListener("data", onData);
      socket.removeListener("error", onError);
      socket.removeListener("end", onEnd);
    };
    socket.on("data", onData);
    socket.once("error", onError);
    socket.once("end", onEnd);
  });
}
