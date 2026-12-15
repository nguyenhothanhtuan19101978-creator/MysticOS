import { afterEach, describe, expect, it, vi } from "vitest";
import { CloseResources } from "./CloseResources.js";
import { shutdownHttpServer } from "./shutdownHttpServer.js";

describe("shutdownHttpServer", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("force-closes remaining connections after the grace period", () => {
    vi.useFakeTimers();
    const callbacks: { finishClose?: (error?: Error) => void } = {};
    const server = {
      close: vi.fn((callback: (error?: Error) => void) => {
        callbacks.finishClose = callback;
      }),
      closeAllConnections: vi.fn(),
    };
    const resources = new CloseResources();
    const closeResource = vi.fn();
    resources.add(closeResource);
    const onFailure = vi.fn();

    shutdownHttpServer(server as never, resources, onFailure);

    expect(server.close).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(4_999);
    expect(server.closeAllConnections).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(server.closeAllConnections).toHaveBeenCalledOnce();
    expect(closeResource).not.toHaveBeenCalled();

    callbacks.finishClose?.();
    expect(closeResource).toHaveBeenCalledOnce();
    expect(onFailure).not.toHaveBeenCalled();
  });

  it("cancels forced close after graceful shutdown and reports cleanup failures", () => {
    vi.useFakeTimers();
    const callbacks: { finishClose?: (error?: Error) => void } = {};
    const server = {
      close: vi.fn((callback: (error?: Error) => void) => {
        callbacks.finishClose = callback;
      }),
      closeAllConnections: vi.fn(),
    };
    const resources = new CloseResources();
    resources.add(() => {
      throw new Error("resource close failed");
    });
    const onFailure = vi.fn();

    shutdownHttpServer(server as never, resources, onFailure);
    callbacks.finishClose?.(new Error("server close failed"));

    expect(onFailure.mock.calls).toEqual([
      ["resource-cleanup"],
      ["server-shutdown"],
    ]);
    vi.advanceTimersByTime(5_000);
    expect(server.closeAllConnections).not.toHaveBeenCalled();
  });
});
