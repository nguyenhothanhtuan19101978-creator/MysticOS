$ErrorActionPreference = "Stop"

$root = "src/core/bicanh/evidence/runtime"
New-Item -ItemType Directory -Force -Path $root | Out-Null

Set-Content "$root/EvidenceRuntimeContract.ts" @'
export interface EvidenceRuntimeHealth {
  errors: string[];
  warnings: string[];
}

export interface EvidenceRuntimeDocumentState {
  readyState: DocumentReadyState;
  hasBody: boolean;
  bodyChildCount: number;
}

export interface EvidenceRuntimeRenderingState {
  hasRenderableSurface: boolean;
}

export interface EvidenceRuntimeSnapshot {
  capturedAt: string;

  source: {
    url: string;
    route: string;
    title: string;
  };

  document: EvidenceRuntimeDocumentState;

  runtime: {
    userAgent: string;
    online: boolean;
  };

  rendering: EvidenceRuntimeRenderingState;

  health: EvidenceRuntimeHealth;
}

export interface EvidenceRuntimeSource {
  capture(): EvidenceRuntimeSnapshot;
}
'@ -Encoding utf8

Set-Content "$root/BrowserEvidenceRuntimeSource.ts" @'
import type {
  EvidenceRuntimeSnapshot,
  EvidenceRuntimeSource,
} from "./EvidenceRuntimeContract";

function hasRenderableSurface(): boolean {
  const body = document.body;

  if (!body) return false;

  return Boolean(
    body.querySelector(
      "canvas,svg,img,video,[data-mystic-reality],[data-reality-surface],main,[role='main']",
    ),
  );
}

export class BrowserEvidenceRuntimeSource implements EvidenceRuntimeSource {
  private readonly errors: string[];
  private readonly warnings: string[];

  constructor(options?: {
    errors?: string[];
    warnings?: string[];
  }) {
    this.errors = [...(options?.errors ?? [])];
    this.warnings = [...(options?.warnings ?? [])];
  }

  capture(): EvidenceRuntimeSnapshot {
    const body = document.body;

    return {
      capturedAt: new Date().toISOString(),

      source: {
        url: window.location.href,
        route: window.location.pathname,
        title: document.title,
      },

      document: {
        readyState: document.readyState,
        hasBody: Boolean(body),
        bodyChildCount: body?.children.length ?? 0,
      },

      runtime: {
        userAgent: navigator.userAgent,
        online: navigator.onLine,
      },

      rendering: {
        hasRenderableSurface: hasRenderableSurface(),
      },

      health: {
        errors: [...this.errors],
        warnings: [...this.warnings],
      },
    };
  }
}
'@ -Encoding utf8

Set-Content "$root/BrowserEvidenceRuntimeSource.test.ts" @'
import { describe, expect, it } from "vitest";
import { BrowserEvidenceRuntimeSource } from "./BrowserEvidenceRuntimeSource";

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
      <main>
        <section>Founder Reality</section>
      </main>
    ;

    const snapshot = new BrowserEvidenceRuntimeSource().capture();

    expect(snapshot.document.hasBody).toBe(true);
    expect(snapshot.document.readyState).toBe(document.readyState);
    expect(snapshot.document.bodyChildCount).toBe(1);
  });

  it("detects a renderable surface", () => {
    document.body.innerHTML = 
      <main>
        <canvas></canvas>
      </main>
    ;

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
'@ -Encoding utf8

Set-Content "src/core/bicanh/evidence/EvidenceRuntimeCapture.ts" @'
import { BrowserEvidenceRuntimeSource } from "./runtime/BrowserEvidenceRuntimeSource";

export function captureCurrentEvidenceRuntime() {
  return new BrowserEvidenceRuntimeSource().capture();
}
'@ -Encoding utf8

Write-Host ""
Write-Host "MCK-BI-CANH-EVIDENCE-003 materialized." -ForegroundColor Green
Write-Host "Created:"
Write-Host "  src/core/bicanh/evidence/runtime/EvidenceRuntimeContract.ts"
Write-Host "  src/core/bicanh/evidence/runtime/BrowserEvidenceRuntimeSource.ts"
Write-Host "  src/core/bicanh/evidence/runtime/BrowserEvidenceRuntimeSource.test.ts"
Write-Host "  src/core/bicanh/evidence/EvidenceRuntimeCapture.ts"
Write-Host ""
