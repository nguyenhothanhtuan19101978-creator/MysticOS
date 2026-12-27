import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Duplex, PassThrough } from "node:stream";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LotteryEvidenceCaptureProductionHost } from "./LotteryEvidenceCaptureProductionHost.js";
import {
  runLotteryEvidenceCaptureSupervisorEntryPoint,
  type LotteryEvidenceCaptureSupervisorEntryPointOptions,
} from "./LotteryEvidenceCaptureSupervisorEntryPoint.js";

const temporaryDirectories: string[] = [];
const TEST_PUBLICATION_PIPE = String.raw`\\.\pipe\MysticOS.LotteryEvidenceCapture.Publication.v1.0123456789abcdef`;

async function createConfigFile(): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "mysticos-entrypoint-"));
  temporaryDirectories.push(directory);
  const path = join(directory, "worker-config.json");
  await writeFile(path, JSON.stringify({ schemaVersion: 1 }), {
    encoding: "utf8",
    flag: "wx",
  });
  return path;
}

function createHost() {
  const captureLotteryEvidence = vi.fn(async () => ({}) as never);
  const executeXosombCapture = vi.fn(async () => ({}) as never);
  const close = vi.fn(async () => undefined);
  const host: LotteryEvidenceCaptureProductionHost = {
    getStatus: () =>
      ({
        schemaVersion: 3,
        mode: "OPEN",
        epoch: 7,
        freezeId: null,
        freezeOwnerInstanceId: null,
        freezeOwnerHost: null,
        freezeOwnerPid: null,
        freezeStartedAt: null,
        participantManifestDigest: "a".repeat(64),
        lastErrorCode: null,
        activeLeaseCount: 0,
      }) as ReturnType<LotteryEvidenceCaptureProductionHost["getStatus"]>,
    getStorageCapabilities: () =>
      ({
        platform: "win32",
        fileContentSync: "file-handle-sync",
        atomicNoOverwritePublication: "same-directory-no-overwrite-rename",
        directoryEntrySync: "not-provided",
        hostPowerLossDurability: "not-proven",
      }) as ReturnType<
        LotteryEvidenceCaptureProductionHost["getStorageCapabilities"]
      >,
    captureLotteryEvidence,
    executeXosombCapture,
    close,
  };
  return { host, captureLotteryEvidence, executeXosombCapture, close };
}

function command(
  requestId: string,
  type: string,
  extra: Record<string, unknown> = {},
): string {
  return (
    JSON.stringify({
      protocolVersion: 1,
      requestId,
      type,
      ...extra,
    }) + "\n"
  );
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) =>
        rm(directory, { recursive: true, force: true, maxRetries: 3 }),
      ),
  );
});

describe("LotteryEvidenceCaptureSupervisorEntryPoint", () => {
  it("dispatches only the two fixed capture operations and closes the host", async () => {
    const configPath = await createConfigFile();
    const input = new PassThrough();
    const output = new PassThrough();
    const chunks: Buffer[] = [];
    output.on("data", (chunk: Buffer | string) =>
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)),
    );
    const fake = createHost();
    const openHost = vi.fn(() => fake.host);
    const options: LotteryEvidenceCaptureSupervisorEntryPointOptions = {
      args: ["--config", configPath],
      objectPublicationPipePath: TEST_PUBLICATION_PIPE,
      input,
      output,
      openHost,
    };

    input.end(
      command("health-1", "health") +
        command("lottery-1", "lottery.capture", {
          captureAttemptId: "attempt-lottery",
          request: { requestId: "synthetic" },
        }) +
        command("xosomb-1", "xosomb.capture", {
          captureAttemptId: "attempt-xosomb",
          input: { request: { requestId: "synthetic" } },
        }),
    );

    await expect(
      runLotteryEvidenceCaptureSupervisorEntryPoint(options),
    ).resolves.toBe(0);
    const messages = Buffer.concat(chunks)
      .toString("utf8")
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line) as Record<string, unknown>);

    expect(
      messages.map((message) => message.type ?? message.requestId),
    ).toEqual(["ready", "health-1", "lottery-1", "xosomb-1"]);
    expect(fake.captureLotteryEvidence).toHaveBeenCalledTimes(1);
    expect(fake.executeXosombCapture).toHaveBeenCalledTimes(1);
    expect(fake.close).toHaveBeenCalledTimes(1);
  });

  it("fails closed on unknown command fields without dispatching work", async () => {
    const configPath = await createConfigFile();
    const input = new PassThrough();
    const output = new PassThrough();
    const chunks: Buffer[] = [];
    output.on("data", (chunk: Buffer | string) =>
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)),
    );
    const fake = createHost();
    const options: LotteryEvidenceCaptureSupervisorEntryPointOptions = {
      args: ["--config", configPath],
      objectPublicationPipePath: TEST_PUBLICATION_PIPE,
      input,
      output,
      openHost: () => fake.host,
    };

    input.end(
      command("bad-1", "lottery.capture", {
        captureAttemptId: "attempt-1",
        request: {},
        executable: "cmd.exe",
      }),
    );

    await expect(
      runLotteryEvidenceCaptureSupervisorEntryPoint(options),
    ).resolves.toBe(2);
    const messages = Buffer.concat(chunks)
      .toString("utf8")
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line) as Record<string, unknown>);
    expect(messages.at(-1)).toMatchObject({
      type: "fatal",
      errorCode: "BROKER_REQUEST_SCHEMA_REJECTED",
    });
    expect(fake.captureLotteryEvidence).not.toHaveBeenCalled();
    expect(fake.executeXosombCapture).not.toHaveBeenCalled();
    expect(fake.close).toHaveBeenCalledTimes(1);
  });

  it("rejects a reused request ID before dispatching the second command", async () => {
    const configPath = await createConfigFile();
    const input = new PassThrough();
    const output = new PassThrough();
    const chunks: Buffer[] = [];
    output.on("data", (chunk: Buffer | string) =>
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)),
    );
    const fake = createHost();
    const options: LotteryEvidenceCaptureSupervisorEntryPointOptions = {
      args: ["--config", configPath],
      objectPublicationPipePath: TEST_PUBLICATION_PIPE,
      input,
      output,
      openHost: () => fake.host,
    };

    input.end(
      command("same-id", "health") +
        command("same-id", "lottery.capture", {
          captureAttemptId: "attempt-1",
          request: {},
        }),
    );

    await expect(
      runLotteryEvidenceCaptureSupervisorEntryPoint(options),
    ).resolves.toBe(2);
    const messages = Buffer.concat(chunks)
      .toString("utf8")
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line) as Record<string, unknown>);
    expect(messages.at(-1)).toMatchObject({
      type: "fatal",
      errorCode: "BROKER_REQUEST_ID_REUSED",
    });
    expect(fake.captureLotteryEvidence).not.toHaveBeenCalled();
    expect(fake.executeXosombCapture).not.toHaveBeenCalled();
    expect(fake.close).toHaveBeenCalledTimes(1);
  });
  it("requires WorkerCommand outside the injected test-stream mode", async () => {
    const input = new PassThrough();

    await expect(
      runLotteryEvidenceCaptureSupervisorEntryPoint({
        args: ["--config", "unused-config.json"],
        workerCommandPipePath: "",
        input,
      }),
    ).resolves.toBe(1);

    expect(input.destroyed).toBe(true);
  });

  it("does not fall back to stdio when the WorkerCommand connection fails", async () => {
    const configPath = await createConfigFile();
    const input = new PassThrough();
    const output = new PassThrough();
    const chunks: Buffer[] = [];
    output.on("data", (chunk: Buffer | string) =>
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)),
    );

    await expect(
      runLotteryEvidenceCaptureSupervisorEntryPoint({
        args: ["--config", configPath],
        workerCommandPipePath: String.raw`\\.\pipe\MysticOS.LotteryEvidenceCapture.WorkerCommand.v1.0123456789abcdef`,
        input,
        output,
        connectWorkerCommandPipe: async () => {
          throw new Error("WORKER_COMMAND_PIPE_CONNECT_FAILED");
        },
      }),
    ).resolves.toBe(1);

    expect(chunks).toHaveLength(0);
  });

  it("uses the authenticated command pipe as both protocol streams", async () => {
    const configPath = await createConfigFile();
    const chunks: Buffer[] = [];
    const commandPipe = new Duplex({
      read() {},
      write(chunk, _encoding, callback) {
        chunks.push(Buffer.from(chunk));
        callback();
      },
    });
    const fake = createHost();
    const connectWorkerCommandPipe = vi.fn(async () => {
      queueMicrotask(() => {
        commandPipe.push(Buffer.from(command("pipe-health", "health")));
        commandPipe.push(null);
      });
      return commandPipe as never;
    });

    await expect(
      runLotteryEvidenceCaptureSupervisorEntryPoint({
        args: ["--config", configPath],
        objectPublicationPipePath: TEST_PUBLICATION_PIPE,
        workerCommandPipePath: String.raw`\\.\pipe\MysticOS.LotteryEvidenceCapture.WorkerCommand.v1.0123456789abcdef`,
        connectWorkerCommandPipe,
        openHost: () => fake.host,
      }),
    ).resolves.toBe(0);

    const messages = Buffer.concat(chunks)
      .toString("utf8")
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line) as Record<string, unknown>);
    expect(connectWorkerCommandPipe).toHaveBeenCalledTimes(1);
    expect(
      messages.map((message) => message.type ?? message.requestId),
    ).toEqual(["ready", "pipe-health"]);
    expect(fake.close).toHaveBeenCalledTimes(1);
  });
});
