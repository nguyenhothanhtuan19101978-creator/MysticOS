import { describe, expect, it, vi } from "vitest";
import {
  readApprovedCaddyRuntimeConfig,
  startCaddyIngress,
} from "./caddy-ingress-bootstrap.mjs";

const ingressPort = 25173;
const vitePort = 25174;
const adminPort = 25179;
const validProcess = {
  ProcessId: 18356,
  Name: "caddy.exe",
  CommandLine: '"C:\\Program Files\\Caddy\\caddy.exe" run --config Caddyfile',
};
const validServers = {
  srv0: {
    listen: ["127.0.0.1:25173"],
    routes: [
      {
        match: [{ host: ["localhost"] }],
        handle: [
          {
            handler: "reverse_proxy",
            upstreams: [{ dial: "127.0.0.1:25174" }],
          },
        ],
      },
    ],
  },
};

function createDependencies(overrides = {}) {
  const child = { exitCode: null, signalCode: null };
  const dependencies = {
    platform: "win32",
    root: "C:\\mysticos-test",
    vitePort,
    approvedIngressPort: ingressPort,
    approvedVitePort: vitePort,
    adminPort,
    resolvePath: vi.fn((...parts) => parts.join("/")),
    existsSync: vi.fn(() => true),
    resolveServicePort: vi.fn(() => ingressPort),
    spawnSync: vi.fn((executable) =>
      executable === "where.exe"
        ? { status: 1, stdout: "", stderr: "" }
        : { status: 0, stdout: "", stderr: "" },
    ),
    environment: {
      MYSTICOS_CADDY_EXECUTABLE: "C:\\Caddy\\caddy.exe",
    },
    getListenerPid: vi.fn(() => validProcess.ProcessId),
    inspectProcess: vi.fn(() => validProcess),
    canConnect: vi.fn(async () => true),
    fetchImpl: vi.fn(async () => ({
      ok: true,
      json: async () => validServers,
    })),
    waitForTls: vi.fn(async () => {}),
    startExternal: vi.fn(() => child),
    log: vi.fn(),
    fail(message) {
      throw new Error(message);
    },
  };
  return { ...dependencies, ...overrides };
}

describe("Caddy ingress startup orchestration", () => {
  it("does nothing outside Windows", async () => {
    const dependencies = createDependencies({ platform: "linux" });
    await expect(startCaddyIngress(dependencies)).resolves.toBe("disabled");
    expect(dependencies.existsSync).not.toHaveBeenCalled();
    expect(dependencies.spawnSync).not.toHaveBeenCalled();
  });

  it("leaves HTTPS ingress disabled when the local Caddyfile is absent", async () => {
    const dependencies = createDependencies({
      existsSync: vi.fn(() => false),
    });
    await expect(startCaddyIngress(dependencies)).resolves.toBe("disabled");
    expect(dependencies.resolveServicePort).not.toHaveBeenCalled();
    expect(dependencies.spawnSync).not.toHaveBeenCalled();
    expect(dependencies.log).toHaveBeenCalledOnce();
  });

  it("preserves the approved production port profile by default", async () => {
    const dependencies = createDependencies({
      approvedIngressPort: undefined,
      approvedVitePort: undefined,
    });
    await expect(startCaddyIngress(dependencies)).rejects.toThrow(
      "requires ingress 5173 and Vite upstream 5174",
    );
    expect(dependencies.spawnSync).not.toHaveBeenCalled();
  });

  it("validates the Caddyfile before probing or reusing a listener", async () => {
    const events = [];
    const dependencies = createDependencies({
      spawnSync: vi.fn((executable) => {
        events.push(executable);
        return executable === "where.exe"
          ? { status: 1, stdout: "" }
          : { status: 0, stdout: "", stderr: "" };
      }),
      getListenerPid: vi.fn(() => {
        events.push("listener");
        return validProcess.ProcessId;
      }),
    });
    await expect(startCaddyIngress(dependencies)).resolves.toBe("reused");
    expect(events).toEqual(["where.exe", "C:\\Caddy\\caddy.exe", "listener"]);
  });

  it("reuses the verified Caddy process and never registers it as a child", async () => {
    const dependencies = createDependencies();
    await expect(startCaddyIngress(dependencies)).resolves.toBe("reused");
    expect(dependencies.spawnSync).toHaveBeenNthCalledWith(
      2,
      "C:\\Caddy\\caddy.exe",
      [
        "validate",
        "--config",
        "C:/mysticos-test/data/auth-local/caddy/Caddyfile",
        "--adapter",
        "caddyfile",
      ],
      expect.objectContaining({ cwd: dependencies.root }),
    );
    expect(dependencies.fetchImpl).toHaveBeenCalledOnce();
    expect(dependencies.startExternal).not.toHaveBeenCalled();
    expect(dependencies.waitForTls).toHaveBeenCalledWith(
      ingressPort,
      null,
      "Existing Caddy ingress",
    );
  });

  it("spawns and waits for a new Caddy process only when the ingress port is unused", async () => {
    const child = { exitCode: null, signalCode: null };
    const dependencies = createDependencies({
      getListenerPid: vi.fn(() => null),
      inspectProcess: vi.fn(() => null),
      canConnect: vi.fn(async () => false),
      startExternal: vi.fn(() => child),
    });
    await expect(startCaddyIngress(dependencies)).resolves.toBe("started");
    expect(dependencies.fetchImpl).not.toHaveBeenCalled();
    expect(dependencies.startExternal).toHaveBeenCalledWith(
      "C:\\Caddy\\caddy.exe",
      [
        "run",
        "--config",
        "C:/mysticos-test/data/auth-local/caddy/Caddyfile",
        "--adapter",
        "caddyfile",
      ],
      "Caddy HTTPS ingress",
    );
    expect(dependencies.waitForTls).toHaveBeenCalledWith(
      ingressPort,
      child,
      "Caddy HTTPS ingress",
    );
  });

  it("fails closed for an occupied but unverifiable ingress port", async () => {
    const dependencies = createDependencies({
      inspectProcess: vi.fn(() => null),
    });
    await expect(startCaddyIngress(dependencies)).rejects.toThrow(
      "owner and active Caddy route could not be verified",
    );
    expect(dependencies.startExternal).not.toHaveBeenCalled();
    expect(dependencies.waitForTls).not.toHaveBeenCalled();
  });

  it("does not spawn Caddy when Caddyfile validation fails", async () => {
    const dependencies = createDependencies({
      spawnSync: vi.fn((executable) =>
        executable === "where.exe"
          ? { status: 1, stdout: "" }
          : { status: 1, stderr: "invalid Caddyfile" },
      ),
    });
    await expect(startCaddyIngress(dependencies)).rejects.toThrow(
      "Caddy rejected the local ingress configuration: invalid Caddyfile",
    );
    expect(dependencies.getListenerPid).not.toHaveBeenCalled();
    expect(dependencies.startExternal).not.toHaveBeenCalled();
  });

  it("resolves Caddy from PATH when no explicit executable is configured", async () => {
    const dependencies = createDependencies({
      environment: {},
      spawnSync: vi.fn((executable) =>
        executable === "where.exe"
          ? { status: 0, stdout: "C:\\Caddy\\caddy.exe\r\n" }
          : { status: 0, stdout: "", stderr: "" },
      ),
    });
    await expect(startCaddyIngress(dependencies)).resolves.toBe("reused");
    expect(dependencies.spawnSync).toHaveBeenNthCalledWith(
      2,
      "C:\\Caddy\\caddy.exe",
      expect.any(Array),
      expect.any(Object),
    );
  });

  it("sends the Admin API's loopback Origin and validates the returned route", async () => {
    const fetchImpl = vi.fn(async (url, init) => ({
      ok: true,
      json: async () => validServers,
      request: { url, init },
    }));
    await expect(
      readApprovedCaddyRuntimeConfig({
        adminPort,
        ingressPort,
        vitePort,
        fetchImpl,
      }),
    ).resolves.toBe(true);
    expect(fetchImpl).toHaveBeenCalledWith(
      "http://127.0.0.1:25179/config/apps/http/servers",
      expect.objectContaining({
        headers: { Origin: "http://127.0.0.1:25179" },
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it("fails closed when the Admin API refuses or cannot return its config", async () => {
    await expect(
      readApprovedCaddyRuntimeConfig({
        adminPort,
        ingressPort,
        vitePort,
        fetchImpl: vi.fn(async () => ({ ok: false })),
      }),
    ).resolves.toBe(false);
    await expect(
      readApprovedCaddyRuntimeConfig({
        adminPort,
        ingressPort,
        vitePort,
        fetchImpl: vi.fn(async () => {
          throw new Error("Admin API unavailable");
        }),
      }),
    ).resolves.toBe(false);
  });
});
