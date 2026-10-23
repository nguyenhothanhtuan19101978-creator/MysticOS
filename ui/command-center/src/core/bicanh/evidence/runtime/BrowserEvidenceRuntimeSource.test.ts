import { describe, expect, it } from "vitest";
import { BrowserEvidenceRuntimeSource } from "./BrowserEvidenceRuntimeSource.js";

describe("BrowserEvidenceRuntimeSource", () => {
  it("captures browser runtime identity", () => {
    document.title = "MysticOS Runtime";

    const snapshot = new BrowserEvidenceRuntimeSource().capture();

    expect(snapshot.source.url).toBe(window.location.href);
    expect(snapshot.source.route).toBe(window.location.pathname);
    expect(snapshot.source.title).toBe("MysticOS Runtime");
    expect(snapshot.capturedAt).toBeTruthy();
  });

  it("captures document runtime state", () => {
    document.body.innerHTML =
      "<main><section>Founder Reality</section></main>";

    const snapshot = new BrowserEvidenceRuntimeSource().capture();

    expect(snapshot.document.hasBody).toBe(true);
    expect(snapshot.document.readyState).toBe(document.readyState);
    expect(snapshot.document.bodyChildCount).toBe(1);
  });

  it("detects a renderable surface", () => {
    document.body.innerHTML = "<main><canvas></canvas></main>";

    const snapshot = new BrowserEvidenceRuntimeSource().capture();

    expect(snapshot.rendering.hasRenderableSurface).toBe(true);
  });

  it("reports runtime health supplied by the observer", () => {
    const snapshot = new BrowserEvidenceRuntimeSource({
      errors: ["WebGL initialization failed"],
      warnings: ["Fallback renderer active"],
    }).capture();

    expect(snapshot.health.errors).toEqual([
      "WebGL initialization failed",
    ]);

    expect(snapshot.health.warnings).toEqual([
      "Fallback renderer active",
    ]);
  });

  it("reports no health issues when none are supplied", () => {
    const snapshot = new BrowserEvidenceRuntimeSource().capture();

    expect(snapshot.health.errors).toEqual([]);
    expect(snapshot.health.warnings).toEqual([]);
  });
});
