import { describe, expect, it } from "vitest";
import {
  resolveServicePort,
  resolveServicePorts,
} from "./services.manifest.mjs";

describe("MysticOS service port manifest", () => {
  it("preserves the default development ports when Caddy is disabled", () => {
    expect(resolveServicePorts({ environment: {} })).toEqual({
      vitePort: 5173,
      verifierPort: 5174,
      bridgePort: 5175,
      caddyPort: 5173,
    });
  });

  it(
    "reserves 5174 for Vite and moves the default verifier to 5180 for the Caddy profile",
    () => {
      expect(
        resolveServicePorts({ caddyEnabled: true, environment: {} }),
      ).toEqual({
        vitePort: 5174,
        verifierPort: 5180,
        bridgePort: 5175,
        caddyPort: 5173,
      });
    },
  );

  it(
    "uses the preview port without changing the Reality Proof defaults",
    () => {
      expect(
        resolveServicePorts({ mode: "preview", environment: {} }),
      ).toEqual({
        vitePort: 4173,
        verifierPort: 5174,
        bridgePort: 5175,
        caddyPort: 5173,
      });
    },
  );

  it(
    "rejects an explicitly configured verifier port that conflicts with Vite",
    () => {
      expect(() =>
        resolveServicePorts({
          environment: {
            MYSTICOS_VITE_PORT: "5173",
            MYSTICOS_REALITY_VERIFIER_PORT: "5173",
          },
        }),
      ).toThrow("MYSTICOS_REALITY_VERIFIER_PORT conflicts with the Vite port.");
    },
  );

  it("rejects duplicate ports between Reality Proof services", () => {
    expect(() =>
      resolveServicePorts({
        environment: {
          MYSTICOS_REALITY_VERIFIER_PORT: "5180",
          MYSTICOS_REALITY_COUNCIL_BRIDGE_PORT: "5180",
        },
      }),
    ).toThrow("Vite and Reality Proof services must use distinct TCP ports.");
  });

  it("rejects invalid configured ports", () => {
    expect(() =>
      resolveServicePort("vite", { MYSTICOS_VITE_PORT: "70000" }),
    ).toThrow("MYSTICOS_VITE_PORT must be a valid TCP port.");
  });
});
