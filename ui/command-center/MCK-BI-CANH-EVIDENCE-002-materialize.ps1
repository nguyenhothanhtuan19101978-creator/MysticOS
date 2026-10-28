$ErrorActionPreference = "Stop"

$root = "src/core/bicanh/evidence/content"
New-Item -ItemType Directory -Force -Path $root | Out-Null

@'
export type EvidenceContentElementKind =
  | "heading"
  | "paragraph"
  | "button"
  | "link"
  | "input"
  | "status"
  | "other";

export interface EvidenceContentElement {
  kind: EvidenceContentElementKind;
  text: string;
  selector?: string;
  role?: string;
  accessibleName?: string;
}

export interface EvidenceContentSnapshot {
  capturedAt: string;
  source: {
    url: string;
    title: string;
    route: string;
  };
  visibleText: string;
  headings: string[];
  elements: EvidenceContentElement[];
  counts: {
    headings: number;
    interactive: number;
    totalElements: number;
  };
}

export interface EvidenceContentSource {
  capture(): EvidenceContentSnapshot;
}
'@ | Set-Content "$root/EvidenceContentContract.ts" -Encoding utf8

@'
import type {
  EvidenceContentElement,
  EvidenceContentSnapshot,
  EvidenceContentSource,
} from "./EvidenceContentContract";

const TEXT_SELECTOR =
  "h1,h2,h3,h4,h5,h6,p,button,a,input,textarea,select,[role='button'],[role='status'],[aria-label]";

function clean(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function classify(element: Element): EvidenceContentElement["kind"] {
  const tag = element.tagName.toLowerCase();
  const role = element.getAttribute("role");

  if (/^h[1-6]$/.test(tag)) return "heading";
  if (tag === "button" || role === "button") return "button";
  if (tag === "a") return "link";
  if (tag === "input" || tag === "textarea" || tag === "select") return "input";
  if (role === "status") return "status";
  if (tag === "p") return "paragraph";
  return "other";
}

function isVisible(element: Element): boolean {
  if (!(element instanceof HTMLElement)) return false;

  const style = window.getComputedStyle(element);
  const rect = element.getBoundingClientRect();

  return (
    style.display !== "none" &&
    style.visibility !== "hidden" &&
    Number(style.opacity) !== 0 &&
    rect.width > 0 &&
    rect.height > 0
  );
}

export class BrowserEvidenceContentSource implements EvidenceContentSource {
  capture(): EvidenceContentSnapshot {
    const elements: EvidenceContentElement[] = [];

    document.querySelectorAll(TEXT_SELECTOR).forEach((element) => {
      if (!isVisible(element)) return;

      const text = clean(
        element.textContent ||
          element.getAttribute("aria-label") ||
          (element instanceof HTMLInputElement ? element.value : ""),
      );

      if (!text) return;

      const role = element.getAttribute("role") ?? undefined;

      const accessibleName =
        element.getAttribute("aria-label") ??
        (element instanceof HTMLButtonElement
          ? clean(element.textContent)
          : undefined);

      elements.push({
        kind: classify(element),
        text,
        role,
        accessibleName,
      });
    });

    const headings = elements
      .filter((element) => element.kind === "heading")
      .map((element) => element.text);

    const interactive = elements.filter((element) =>
      ["button", "link", "input"].includes(element.kind),
    );

    return {
      capturedAt: new Date().toISOString(),

      source: {
        url: window.location.href,
        title: document.title,
        route: window.location.pathname,
      },

      visibleText: clean(document.body?.innerText),

      headings,

      elements,

      counts: {
        headings: headings.length,
        interactive: interactive.length,
        totalElements: elements.length,
      },
    };
  }
}
'@ | Set-Content "$root/BrowserEvidenceContentSource.ts" -Encoding utf8

@'
import { describe, expect, it } from "vitest";
import { BrowserEvidenceContentSource } from "./BrowserEvidenceContentSource";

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
'@ | Set-Content "$root/BrowserEvidenceContentSource.test.ts" -Encoding utf8

@'
import { BrowserEvidenceContentSource } from "./content/BrowserEvidenceContentSource";

export function captureCurrentEvidenceContent() {
  return new BrowserEvidenceContentSource().capture();
}
'@ | Set-Content "src/core/bicanh/evidence/EvidenceContentCapture.ts" -Encoding utf8

Write-Host ""
Write-Host "MCK-BI-CANH-EVIDENCE-002 materialized." -ForegroundColor Green
Write-Host "Created:"
Write-Host "  src/core/bicanh/evidence/content/EvidenceContentContract.ts"
Write-Host "  src/core/bicanh/evidence/content/BrowserEvidenceContentSource.ts"
Write-Host "  src/core/bicanh/evidence/content/BrowserEvidenceContentSource.test.ts"
Write-Host "  src/core/bicanh/evidence/EvidenceContentCapture.ts"
Write-Host ""