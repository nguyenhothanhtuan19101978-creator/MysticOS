import { PassThrough } from "node:stream";
import type { Socket } from "node:net";
import { describe, expect, it, vi } from "vitest";
import { connectWindowsWorkerCommandPipe } from "./WindowsWorkerCommandPipeClient.js";

const PIPE_PATH = String.raw`\\.\pipe\MysticOS.LotteryEvidenceCapture.WorkerCommand.v1.0123456789abcdef`;

describe("WindowsWorkerCommandPipeClient", () => {
  it("rejects an invalid endpoint before opening a socket", async () => {
    const connectSocket = vi.fn(() => new PassThrough() as unknown as Socket);
    await expect(
      connectWindowsWorkerCommandPipe(String.raw`\\.\pipe\untrusted`, connectSocket),
    ).rejects.toThrow("WORKER_COMMAND_PIPE_PATH_INVALID");
    expect(connectSocket).not.toHaveBeenCalled();
  });

  it("resolves only after the named-pipe socket connects", async () => {
    const socket = new PassThrough();
    const connectSocket = vi.fn(() => {
      queueMicrotask(() => socket.emit("connect"));
      return socket as unknown as Socket;
    });
    await expect(
      connectWindowsWorkerCommandPipe(PIPE_PATH, connectSocket),
    ).resolves.toBe(socket);
    expect(connectSocket).toHaveBeenCalledWith(PIPE_PATH);
    socket.destroy();
  });

  it("rejects and destroys a socket that fails before connecting", async () => {
    const socket = new PassThrough();
    const connectSocket = vi.fn(() => {
      queueMicrotask(() => socket.emit("error", new Error("ECONNREFUSED")));
      return socket as unknown as Socket;
    });
    await expect(
      connectWindowsWorkerCommandPipe(PIPE_PATH, connectSocket),
    ).rejects.toThrow("ECONNREFUSED");
    expect(socket.destroyed).toBe(true);
  });
});
