// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  injectMysticosReleaseMarker,
  resolveMysticosReleaseId,
} from "./release-marker.mjs";

const revision = "a".repeat(40);
const html = [
  "<!doctype html>",
  "<html><head>",
  "  <title>command-center</title>",
  "</head><body></body></html>",
].join("\n");

describe("MysticOS immutable release marker", () => {
  it("uses the full checked-out Git commit SHA as the release ID", () => {
    expect(resolveMysticosReleaseId({ gitRevision: revision })).toBe(revision);
  });

  it(
    "accepts an explicitly declared revision only when it matches Git HEAD",
    () => {
    expect(
      resolveMysticosReleaseId({
        gitRevision: revision,
        declaredRevision: revision,
      }),
    ).toBe(revision);
    expect(() =>
      resolveMysticosReleaseId({
        gitRevision: revision,
        declaredRevision: "b".repeat(40),
      }),
    ).toThrow(/must match/i);
  });

  it(
    "fails closed when the checked-out revision is unavailable or incomplete",
    () => {
    expect(() =>
      resolveMysticosReleaseId({ gitRevision: "unresolved" }),
    ).toThrow(/full 40-character Git commit SHA/i);
    expect(() =>
      resolveMysticosReleaseId({ gitRevision: "" }),
    ).toThrow(/full 40-character Git commit SHA/i);
  });

  it("injects the immutable marker into the document head", () => {
    const result = injectMysticosReleaseMarker(html, revision);
    expect(result).toContain(
      `<meta name="mysticos-release-id" content="${revision}" />`,
    );
    expect(result.indexOf("mysticos-release-id")).toBeLessThan(
      result.indexOf("<title>"),
    );
  });

  it(
    "rejects a pre-existing marker rather than creating ambiguous identity",
    () => {
    const marked = html.replace(
      "<head>",
      `<head><meta name="mysticos-release-id" content="${revision}" />`,
    );
    expect(() => injectMysticosReleaseMarker(marked, revision)).toThrow(
      /already contains/i,
    );
  });

  it("rejects documents without exactly one head element", () => {
    expect(() =>
      injectMysticosReleaseMarker("<html><body></body></html>", revision),
    ).toThrow(/exactly one head/i);
  });
});
