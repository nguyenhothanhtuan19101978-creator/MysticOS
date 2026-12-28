import { describe, expect, it, vi } from "vitest";
import { startBootstrapViteStack } from "./bootstrap-vite-startup.mjs";

function createDependencies(overrides = {}) {
  const events = [];
  const child = { exitCode: null, signalCode: null };
  const dependencies = {
    mode: "start",
    vitePort: 25474,
    root: "C:/mysticos-test",
    resolvePath: vi.fn((...parts) => parts.join("/")),
    existsSync: vi.fn(() => true),
    assertPortAvailable: vi.fn(async (port, label) => {
      events.push(["assertPortAvailable", port, label]);
    }),
    startNode: vi.fn((args, label) => {
      events.push(["startNode", args, label]);
      return child;
    }),
    waitForPort: vi.fn(async (port, process, label) => {
      events.push(["waitForPort", port, process, label]);
    }),
    startCaddyIngress: vi.fn(async (port) => {
      events.push(["startCaddyIngress", port]);
    }),
    log: vi.fn((message) => events.push(["log", message])),
  };
  return { ...dependencies, ...overrides, events, child };
}

describe("bootstrap Vite startup orchestration", () => {
  it("starts Vite, waits for TCP readiness, and only then starts Caddy", async () => {
    const dependencies = createDependencies();

    await expect(startBootstrapViteStack(dependencies)).resolves.toBe(
      dependencies.child,
    );

    expect(dependencies.events.map(([name]) => name)).toEqual([
      "assertPortAvailable",
      "log",
      "startNode",
      "waitForPort",
      "startCaddyIngress",
    ]);
    expect(dependencies.startNode).toHaveBeenCalledWith(
      ["C:/mysticos-test/tools/excel-encryption-server/dev.mjs"],
      "Vite/Excel development server",
    );
    expect(dependencies.startCaddyIngress).toHaveBeenCalledWith(25474);
  });

  it("does not start the launcher when the Vite port is occupied", async () => {
    const dependencies = createDependencies({
      assertPortAvailable: vi.fn(async () => {
        throw new Error("Vite port is occupied");
      }),
    });

    await expect(startBootstrapViteStack(dependencies)).rejects.toThrow(
      "Vite port is occupied",
    );
    expect(dependencies.startNode).not.toHaveBeenCalled();
    expect(dependencies.waitForPort).not.toHaveBeenCalled();
    expect(dependencies.startCaddyIngress).not.toHaveBeenCalled();
  });

  it("blocks before spawning when the Excel/Vite launcher is missing", async () => {
    const dependencies = createDependencies({
      existsSync: vi.fn(() => false),
    });

    await expect(startBootstrapViteStack(dependencies)).rejects.toThrow(
      "Existing Excel/Vite development launcher is missing.",
    );
    expect(dependencies.assertPortAvailable).toHaveBeenCalledOnce();
    expect(dependencies.startNode).not.toHaveBeenCalled();
    expect(dependencies.startCaddyIngress).not.toHaveBeenCalled();
  });

  it("never starts Caddy when Vite TCP readiness fails", async () => {
    const dependencies = createDependencies({
      waitForPort: vi.fn(async () => {
        throw new Error("Vite did not become ready");
      }),
    });

    await expect(startBootstrapViteStack(dependencies)).rejects.toThrow(
      "Vite did not become ready",
    );
    expect(dependencies.startCaddyIngress).not.toHaveBeenCalled();
  });

  it("uses preview arguments and does not start Caddy in preview mode", async () => {
    const dependencies = createDependencies({ mode: "preview" });

    await expect(startBootstrapViteStack(dependencies)).resolves.toBe(
      dependencies.child,
    );

    expect(dependencies.assertPortAvailable).toHaveBeenCalledWith(
      25474,
      "Vite preview",
    );
    expect(dependencies.startNode).toHaveBeenCalledWith(
      [
        "C:/mysticos-test/tools/excel-encryption-server/dev.mjs",
        "preview",
      ],
      "Vite/Excel development server",
    );
    expect(dependencies.waitForPort).toHaveBeenCalledWith(
      25474,
      dependencies.child,
      "Vite preview",
    );
    expect(dependencies.startCaddyIngress).not.toHaveBeenCalled();
  });

  it("passes the exact child and configured port to the readiness gate", async () => {
    const dependencies = createDependencies();

    await startBootstrapViteStack(dependencies);

    expect(dependencies.waitForPort).toHaveBeenCalledOnce();
    expect(dependencies.waitForPort).toHaveBeenCalledWith(
      dependencies.vitePort,
      dependencies.child,
      "Vite development server",
    );
  });
});
