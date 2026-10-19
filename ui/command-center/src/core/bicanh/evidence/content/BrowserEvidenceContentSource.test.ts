import { describe, expect, it } from "vitest";
import { BrowserEvidenceContentSource } from "./BrowserEvidenceContentSource.js";

describe("BrowserEvidenceContentSource", () => {
  it("captures visible semantic content", () => {
    document.body.innerHTML = `
      <main>
        <h1>Founder Reality</h1>
        <p>Strategic Continuity</p>
        <button>Capture Evidence</button>
        <a href="/council">Council</a>
        <div style="display:none">Hidden evidence</div>
      </main>
    `;

    const snapshot = new BrowserEvidenceContentSource().capture();

    expect(snapshot.headings).toEqual(["Founder Reality"]);
    expect(snapshot.visibleText).toContain("Founder Reality");
    expect(snapshot.visibleText).toContain("Strategic Continuity");
    expect(snapshot.visibleText).toContain("Capture Evidence");
    expect(snapshot.visibleText).not.toContain("Hidden evidence");
    expect(snapshot.counts.interactive).toBe(2);
  });

  it("captures route and title", () => {
    document.title = "MysticOS";

    const snapshot = new BrowserEvidenceContentSource().capture();

    expect(snapshot.source.title).toBe("MysticOS");
    expect(snapshot.source.route).toBe(window.location.pathname);
    expect(snapshot.capturedAt).toBeTruthy();
  });

  it("does not include invisible elements", () => {
    document.body.innerHTML = `
      <h2>Visible</h2>
      <h2 style="visibility:hidden">Invisible</h2>
      <h2 style="display:none">Hidden</h2>
    `;

    const snapshot = new BrowserEvidenceContentSource().capture();

    expect(snapshot.headings).toEqual(["Visible"]);
  });
});
