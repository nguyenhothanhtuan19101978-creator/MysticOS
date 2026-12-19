import { describe, expect, it } from "vitest";
import {
  assertLoopbackVerifierHost,
  assertRealityProofTargetHost,
} from "./VerifierHostPolicy";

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

describe("assertRealityProofTargetHost", () => {
  it("accepts an explicitly allowlisted target hostname", () => {
    expect(() =>
      assertRealityProofTargetHost("http://127.0.0.1:5174/", ["127.0.0.1"]),
    ).not.toThrow();
  });

  it("matches hostnames case-insensitively", () => {
    expect(() =>
      assertRealityProofTargetHost("https://EXAMPLE.test/path", [
        "example.test",
      ]),
    ).not.toThrow();
  });

  it("rejects a hostname absent from the allowlist", () => {
    expect(() =>
      assertRealityProofTargetHost("http://127.0.0.1:9/", ["192.0.2.1"]),
    ).toThrow("hostname must be included");
  });

  it.each([
    "not-a-url",
    "ftp://example.test/",
    "https://user:pass@example.test/",
    "https://example.test/#fragment",
  ])("rejects unsafe or malformed URL %s", (url) => {
    expect(() => assertRealityProofTargetHost(url, ["example.test"])).toThrow();
  });

  it("rejects an empty allowlist", () => {
    expect(() =>
      assertRealityProofTargetHost("http://127.0.0.1:5174/", []),
    ).toThrow("hostname must be included");
  });
});
