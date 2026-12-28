import { describe, expect, it, vi } from "vitest";
import {
  hasApprovedCaddyRoute,
  isCaddyProcessMatch,
  reuseVerifiedCaddyIngress,
} from "./caddy-ingress-runtime.mjs";

const ingressPort = 5173;
const vitePort = 5174;
const validProcess = {
  ProcessId: 12052,
  Name: "caddy.exe",
  CommandLine: '"C:\\Program Files\\Caddy\\caddy.exe" run --config Caddyfile',
};
const validServers = {
  srv0: {
    listen: ["127.0.0.1:5173"],
    routes: [
      {
        match: [{ host: ["localhost"] }],
        handle: [
          {
            handler: "reverse_proxy",
            upstreams: [{ dial: "127.0.0.1:5174" }],
          },
        ],
      },
    ],
  },
};

function createDependencies(overrides = {}) {
  const dependencies = {
    ingressPort,
    vitePort,
    getListenerPid: vi.fn(() => 12052),
    inspectProcess: vi.fn(() => validProcess),
    canConnect: vi.fn(async () => true),
    hasApprovedRuntimeConfig: vi.fn(async () => true),
    waitForTls: vi.fn(async () => {}),
    log: vi.fn(),
    fail(message) {
      throw new Error(message);
    },
  };
  return { ...dependencies, ...overrides };
}

describe("Caddy ingress runtime verification", () => {
  it("requires the exact caddy.exe identity and a standalone run command", () => {
    expect(isCaddyProcessMatch(12052, validProcess)).toBe(true);
    expect(
      isCaddyProcessMatch(12052, {
        ...validProcess,
        Name: "Caddy.exe",
      }),
    ).toBe(false);
    expect(
      isCaddyProcessMatch(12052, {
        ...validProcess,
        CommandLine: "caddy.exe list-modules",
      }),
    ).toBe(false);
  });

  it("rejects process metadata whose PID differs from the listener PID", async () => {
    const dependencies = createDependencies({
      inspectProcess: vi.fn(() => ({ ...validProcess, ProcessId: 12053 })),
    });
    await expect(reuseVerifiedCaddyIngress(dependencies)).rejects.toThrow(
      "owner and active Caddy route could not be verified",
    );
    expect(dependencies.hasApprovedRuntimeConfig).not.toHaveBeenCalled();
    expect(dependencies.waitForTls).not.toHaveBeenCalled();
  });

  it("accepts only a localhost route on the ingress listener with the expected Vite upstream", () => {
    expect(hasApprovedCaddyRoute(validServers, ingressPort, vitePort)).toBe(
      true,
    );
    expect(
      hasApprovedCaddyRoute(
        {
          srv0: {
            ...validServers.srv0,
            routes: [
              {
                ...validServers.srv0.routes[0],
                match: [{ host: ["127.0.0.1"] }],
              },
            ],
          },
        },
        ingressPort,
        vitePort,
      ),
    ).toBe(false);
    expect(
      hasApprovedCaddyRoute(
        {
          srv0: {
            ...validServers.srv0,
            routes: [
              {
                ...validServers.srv0.routes[0],
                handle: [
                  {
                    handler: "reverse_proxy",
                    upstreams: [{ dial: "127.0.0.1:5175" }],
                  },
                ],
              },
            ],
          },
        },
        ingressPort,
        vitePort,
      ),
    ).toBe(false);
  });

  it("rejects a missing approved route even when the listener process is Caddy", async () => {
    const dependencies = createDependencies({
      hasApprovedRuntimeConfig: vi.fn(async () => false),
    });
    await expect(reuseVerifiedCaddyIngress(dependencies)).rejects.toThrow(
      "owner and active Caddy route could not be verified",
    );
    expect(dependencies.waitForTls).not.toHaveBeenCalled();
  });

  it("fails closed when the ingress port is occupied by an unverifiable process", async () => {
    const dependencies = createDependencies({
      inspectProcess: vi.fn(() => null),
    });
    await expect(reuseVerifiedCaddyIngress(dependencies)).rejects.toThrow(
      "owner and active Caddy route could not be verified",
    );
    expect(dependencies.hasApprovedRuntimeConfig).not.toHaveBeenCalled();
  });

  it("reuses a verified process without registering or managing it as a child", async () => {
    const managedChildren = [];
    const dependencies = createDependencies({
      waitForTls: vi.fn(async (_port, child, label) => {
        expect(child).toBeNull();
        expect(label).toBe("Existing Caddy ingress");
      }),
    });
    await expect(reuseVerifiedCaddyIngress(dependencies)).resolves.toBe(true);
    expect(managedChildren).toEqual([]);
    expect(dependencies.log).toHaveBeenCalledOnce();
    expect(dependencies.waitForTls).toHaveBeenCalledOnce();
  });

  it("propagates TLS readiness failure and does not report reuse success", async () => {
    const dependencies = createDependencies({
      waitForTls: vi.fn(async () => {
        throw new Error("TLS readiness failed");
      }),
    });
    await expect(reuseVerifiedCaddyIngress(dependencies)).rejects.toThrow(
      "TLS readiness failed",
    );
  });

  it("returns false without probing TLS when the ingress port is unused", async () => {
    const dependencies = createDependencies({
      getListenerPid: vi.fn(() => null),
      inspectProcess: vi.fn(() => null),
      canConnect: vi.fn(async () => false),
    });
    await expect(reuseVerifiedCaddyIngress(dependencies)).resolves.toBe(false);
    expect(dependencies.waitForTls).not.toHaveBeenCalled();
  });
});
