import { describe, expect, it, afterEach } from "vitest";

import {
  EnvironmentRealityProofExpectedFingerprintResolver,
} from "./RealityProofExpectedFingerprintResolver.js";

describe(
  "EnvironmentRealityProofExpectedFingerprintResolver",
  () => {
    const original =
      process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT;

    afterEach(() => {
      if (original === undefined) {
        delete process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT;
      } else {
        process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT =
          original;
      }
    });

    it("resolves the externally configured fingerprint", () => {
      process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT =
        "external-authority-fingerprint";

      const resolver =
        new EnvironmentRealityProofExpectedFingerprintResolver();

      expect(resolver.resolve()).toBe(
        "external-authority-fingerprint",
      );
    });

    it("returns null when no external fingerprint is configured", () => {
      delete process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT;

      const resolver =
        new EnvironmentRealityProofExpectedFingerprintResolver();

      expect(resolver.resolve()).toBeNull();
    });

    it("returns null for a blank fingerprint", () => {
      process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT =
        "   ";

      const resolver =
        new EnvironmentRealityProofExpectedFingerprintResolver();

      expect(resolver.resolve()).toBeNull();
    });
  },
);