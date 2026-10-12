import { describe, expect, it } from "vitest";
import { assertLoopbackVerifierHost } from "./VerifierHostPolicy";

describe("assertLoopbackVerifierHost", () => {
  it.each(["127.0.0.1", "::1", "localhost"])(
    "accepts loopback bind host %s",
    (host) => {
      expect(() => assertLoopbackVerifierHost(host)).not.toThrow();
    },
  );

  it.each(["0.0.0.0", "::", "192.168.1.10", "verifier.example.test"])(
    "rejects non-loopback bind host %s",
    (host) => {
      expect(() => assertLoopbackVerifierHost(host)).toThrow(
        "Reality Proof verifier must bind to loopback",
      );
    },
  );
});
