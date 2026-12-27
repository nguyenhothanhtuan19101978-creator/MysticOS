import { lstatSync, readFileSync } from "node:fs";
import { once } from "node:events";
import { isAbsolute, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Readable, Writable } from "node:stream";
import type { Socket } from "node:net";
import { connectWindowsWorkerCommandPipe } from "./WindowsWorkerCommandPipeClient.js";
import {
  openLotteryEvidenceCaptureProductionHost,
  type LotteryEvidenceCaptureProductionHost,
} from "./LotteryEvidenceCaptureProductionHost.js";

const PROTOCOL_VERSION = 1;
const MAX_FRAME_BYTES = 8 * 1024 * 1024;
const REQUEST_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const ATTEMPT_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/;
const MAX_SESSION_REQUESTS = 65_536;

type SupervisorCommand =
  | {
      readonly protocolVersion: 1;
      readonly requestId: string;
      readonly type: "health";
    }
  | {
      readonly protocolVersion: 1;
      readonly requestId: string;
      readonly type: "lottery.capture";
      readonly captureAttemptId: string;
      readonly request: unknown;
    }
  | {
      readonly protocolVersion: 1;
      readonly requestId: string;
      readonly type: "xosomb.capture";
      readonly captureAttemptId: string;
      readonly input: Record<string, unknown>;
    };

export interface LotteryEvidenceCaptureSupervisorEntryPointOptions {
  readonly args?: readonly string[];
  readonly input?: Readable;
  readonly output?: Writable;
  readonly openHost?: typeof openLotteryEvidenceCaptureProductionHost;
  readonly objectPublicationPipePath?: string;
  readonly workerCommandPipePath?: string;
  readonly connectWorkerCommandPipe?: (pipePath: string) => Promise<Socket>;
}

function exactKeys(
  value: Record<string, unknown>,
  keys: readonly string[],
): boolean {
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  return (
    actual.length === expected.length &&
    actual.every((key, index) => key === expected[index])
  );
}

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function parseCommand(value: unknown): SupervisorCommand {
  const item = record(value);
  if (
    !item ||
    item.protocolVersion !== PROTOCOL_VERSION ||
    typeof item.requestId !== "string" ||
    !REQUEST_ID_PATTERN.test(item.requestId) ||
    typeof item.type !== "string"
  ) {
    throw new Error("BROKER_REQUEST_ENVELOPE_INVALID");
  }

  if (
    item.type === "health" &&
    exactKeys(item, ["protocolVersion", "requestId", "type"])
  ) {
    return {
      protocolVersion: PROTOCOL_VERSION,
      requestId: item.requestId,
      type: "health",
    };
  }

  if (
    item.type === "lottery.capture" &&
    exactKeys(item, [
      "protocolVersion",
      "requestId",
      "type",
      "captureAttemptId",
      "request",
    ]) &&
    typeof item.captureAttemptId === "string" &&
    ATTEMPT_ID_PATTERN.test(item.captureAttemptId)
  ) {
    return {
      protocolVersion: PROTOCOL_VERSION,
      requestId: item.requestId,
      type: "lottery.capture",
      captureAttemptId: item.captureAttemptId,
      request: item.request,
    };
  }

  if (
    item.type === "xosomb.capture" &&
    exactKeys(item, [
      "protocolVersion",
      "requestId",
      "type",
      "captureAttemptId",
      "input",
    ]) &&
    typeof item.captureAttemptId === "string" &&
    ATTEMPT_ID_PATTERN.test(item.captureAttemptId)
  ) {
    const input = record(item.input);
    if (input) {
      return {
        protocolVersion: PROTOCOL_VERSION,
        requestId: item.requestId,
        type: "xosomb.capture",
        captureAttemptId: item.captureAttemptId,
        input: input as Record<string, unknown>,
      };
    }
  }

  throw new Error("BROKER_REQUEST_SCHEMA_REJECTED");
}

async function writeJsonLine(
  output: Writable,
  value: Record<string, unknown>,
): Promise<void> {
  const serialized = JSON.stringify(value) + "\n";
  if (!output.write(serialized, "utf8")) {
    await once(output, "drain");
  }
}

async function* readJsonLines(input: Readable): AsyncGenerator<Buffer> {
  let pending = Buffer.alloc(0);
  for await (const chunk of input) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    pending = Buffer.concat([pending, bytes]);
    let newlineIndex = pending.indexOf(0x0a);
    while (newlineIndex >= 0) {
      if (newlineIndex > MAX_FRAME_BYTES) {
        throw new Error("BROKER_FRAME_TOO_LARGE");
      }
      yield pending.subarray(0, newlineIndex);
      pending = pending.subarray(newlineIndex + 1);
      newlineIndex = pending.indexOf(0x0a);
    }
    if (pending.length > MAX_FRAME_BYTES) {
      throw new Error("BROKER_FRAME_TOO_LARGE");
    }
  }
  if (pending.length > 0) {
    throw new Error("BROKER_TRUNCATED_FINAL_FRAME");
  }
}

function loadProtectedConfig(pathValue: string): unknown {
  if (!isAbsolute(pathValue)) {
    throw new Error("BROKER_CONFIG_PATH_MUST_BE_ABSOLUTE");
  }
  const configPath = resolve(pathValue);
  const stat = lstatSync(configPath);
  if (!stat.isFile() || stat.isSymbolicLink()) {
    throw new Error("BROKER_CONFIG_MUST_BE_A_REGULAR_FILE");
  }
  return JSON.parse(readFileSync(configPath, "utf8")) as unknown;
}

function publicFailureCode(error: unknown): string {
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message?: unknown }).message === "string"
  ) {
    const message = (error as { message: string }).message;
    if (/^[A-Z0-9_]{1,80}$/.test(message)) return message;
  }
  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string" &&
    /^[A-Z0-9_]{1,80}$/.test((error as { code: string }).code)
  ) {
    return (error as { code: string }).code;
  }
  return "CAPTURE_REQUEST_FAILED";
}

async function handleCommand(
  host: LotteryEvidenceCaptureProductionHost,
  command: SupervisorCommand,
): Promise<Record<string, unknown>> {
  if (command.type === "health") {
    const status = host.getStatus();
    return {
      protocolVersion: PROTOCOL_VERSION,
      requestId: command.requestId,
      ok: true,
      result: {
        mode: status.mode,
        epoch: status.epoch,
        schemaVersion: status.schemaVersion,
        activeLeaseCount: status.activeLeaseCount,
        participantManifestDigest: status.participantManifestDigest,
      },
    };
  }

  try {
    const result =
      command.type === "lottery.capture"
        ? await host.captureLotteryEvidence(
            command.request,
            command.captureAttemptId,
          )
        : await host.executeXosombCapture(
            command.input as Parameters<
              LotteryEvidenceCaptureProductionHost["executeXosombCapture"]
            >[0],
            command.captureAttemptId,
          );
    return {
      protocolVersion: PROTOCOL_VERSION,
      requestId: command.requestId,
      ok: true,
      result,
    };
  } catch (error) {
    return {
      protocolVersion: PROTOCOL_VERSION,
      requestId: command.requestId,
      ok: false,
      error: {
        code: publicFailureCode(error),
        message:
          "Capture request failed; inspect protected supervisor diagnostics.",
      },
    };
  }
}

/**
 * Supervisor-owned JSON-lines worker protocol.
 *
 * Production JSONL uses the authenticated WorkerCommand socket exclusively.
 * Stream injection without a WorkerCommand path is supported only by tests.
 * This process does not create a listener, HTTP route or named pipe.
 */
export async function runLotteryEvidenceCaptureSupervisorEntryPoint(
  options: LotteryEvidenceCaptureSupervisorEntryPointOptions = {},
): Promise<number> {
  const args = options.args ?? process.argv.slice(2);
  let input = options.input ?? process.stdin;
  let output = options.output ?? process.stdout;
  const openHost = options.openHost ?? openLotteryEvidenceCaptureProductionHost;

  let host: LotteryEvidenceCaptureProductionHost | undefined;
  let commandPipe: Socket | undefined;
  let commandPipeRequested = false;
  try {
    const commandPipePath =
      options.workerCommandPipePath ?? process.env.MYSTICOS_WORKER_COMMAND_PIPE;
    const hasInjectedTestStreams =
      options.input !== undefined && options.output !== undefined;
    commandPipeRequested = Boolean(commandPipePath) || !hasInjectedTestStreams;
    if (commandPipePath) {
      commandPipe = await (
        options.connectWorkerCommandPipe ?? connectWindowsWorkerCommandPipe
      )(commandPipePath);
      input = commandPipe;
      output = commandPipe;
    } else if (!hasInjectedTestStreams) {
      throw new Error("BROKER_WORKER_COMMAND_PIPE_NOT_CONFIGURED");
    }
    if (
      args.length !== 2 ||
      args[0] !== "--config" ||
      typeof args[1] !== "string"
    ) {
      throw new Error("BROKER_USAGE_REQUIRES_CONFIG");
    }
    const config = loadProtectedConfig(args[1]);
    const objectPublicationPipePath =
      options.objectPublicationPipePath ??
      process.env.MYSTICOS_OBJECT_PUBLICATION_PIPE;
    if (!objectPublicationPipePath) {
      throw new Error("BROKER_PUBLICATION_PIPE_NOT_CONFIGURED");
    }
    host = openHost(config, { objectPublicationPipePath });
    const status = host.getStatus();
    if (status.mode !== "OPEN") {
      throw new Error("COORDINATOR_ADMISSION_NOT_OPEN");
    }

    const seenRequestIds = new Set<string>();
    await writeJsonLine(output, {
      protocolVersion: PROTOCOL_VERSION,
      type: "ready",
      processId: process.pid,
      supportedOperations: ["health", "lottery.capture", "xosomb.capture"],
      coordinator: {
        mode: status.mode,
        epoch: status.epoch,
        schemaVersion: status.schemaVersion,
        participantManifestDigest: status.participantManifestDigest,
      },
    });

    for await (const frame of readJsonLines(input)) {
      let command: SupervisorCommand;
      try {
        const text = new TextDecoder("utf-8", { fatal: true }).decode(frame);
        command = parseCommand(JSON.parse(text) as unknown);
      } catch (error) {
        await writeJsonLine(output, {
          protocolVersion: PROTOCOL_VERSION,
          type: "fatal",
          errorCode: publicFailureCode(error),
        });
        input.destroy();
        return 2;
      }
      if (
        seenRequestIds.has(command.requestId) ||
        seenRequestIds.size >= MAX_SESSION_REQUESTS
      ) {
        await writeJsonLine(output, {
          protocolVersion: PROTOCOL_VERSION,
          type: "fatal",
          errorCode: seenRequestIds.has(command.requestId)
            ? "BROKER_REQUEST_ID_REUSED"
            : "BROKER_SESSION_REQUEST_LIMIT",
        });
        input.destroy();
        return 2;
      }
      seenRequestIds.add(command.requestId);
      await writeJsonLine(output, await handleCommand(host, command));
    }
    return 0;
  } catch (error) {
    if (commandPipe || !commandPipeRequested) {
      try {
        await writeJsonLine(output, {
          protocolVersion: PROTOCOL_VERSION,
          type: "fatal",
          errorCode: publicFailureCode(error),
        });
      } catch {
        // The parent pipe may already be closed; exit remains fail-closed.
      }
    }
    input.destroy();
    return 1;
  } finally {
    await host?.close();
    commandPipe?.destroy();
  }
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
) {
  void runLotteryEvidenceCaptureSupervisorEntryPoint()
    .then((exitCode) => {
      process.exitCode = exitCode;
    })
    .catch(() => {
      process.exitCode = 1;
    });
}
