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

  it("does not mistake an ordinary canvas for a Reality 3D surface", () => {
    document.body.innerHTML = "<main><canvas></canvas></main>";

    const snapshot = new BrowserEvidenceRuntimeSource().capture();

    expect(snapshot.rendering.hasRenderableSurface).toBe(true);
    expect(snapshot.rendering.reality3D.canvasPresent).toBe(false);
    expect(snapshot.rendering.reality3D.livingScenePresent).toBe(false);
    expect(snapshot.rendering.reality3D.ready).toBe(false);
  });

  it("does not report readiness before a Reality 3D frame is rendered", () => {
    document.body.innerHTML = `
      <div data-reality-3d-surface="true"
           data-mystic-living-reality-scene="mounted"
           data-reality-3d-context-valid="true">
        <canvas data-reality-3d-canvas="true"></canvas>
      </div>
    `;

    const snapshot = new BrowserEvidenceRuntimeSource().capture();

    expect(snapshot.rendering.reality3D.canvasPresent).toBe(true);
    expect(snapshot.rendering.reality3D.livingScenePresent).toBe(true);
    expect(snapshot.rendering.reality3D.ready).toBe(false);
  });

  it("reports Reality 3D ready only when all readiness markers are present", () => {
    document.body.innerHTML = `
      <div data-reality-3d-surface="true"
           data-mystic-living-reality-scene="mounted"
           data-reality-3d-context-valid="true"
           data-reality-3d-frame-rendered="true"
           data-reality-3d-ready="true">
        <canvas data-reality-3d-canvas="true"></canvas>
      </div>
    `;

    const snapshot = new BrowserEvidenceRuntimeSource().capture();

    expect(snapshot.rendering.reality3D.canvasPresent).toBe(true);
    expect(snapshot.rendering.reality3D.livingScenePresent).toBe(true);
    expect(snapshot.rendering.reality3D.ready).toBe(true);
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
