import type {
  EvidenceRuntimeSnapshot,
  EvidenceRuntimeSource,
} from "./EvidenceRuntimeContract.js";

function hasRenderableSurface(): boolean {
  const body = document.body;

  if (!body) {
    return false;
  }

  return Boolean(
    body.querySelector(
      [
        "canvas",
        "svg",
        "img",
        "video",
        "[data-mystic-reality]",
        "[data-mystic-reality-surface]",
        "[data-reality-surface]",
        "[data-reality-3d-surface]",
        "main",
        "[role='main']",
      ].join(","),
    ),
  );
}

function inspectReality3D(): {
  canvasPresent: boolean;
  ready: boolean;
  livingScenePresent: boolean;
} {
  const canvasPresent =
    Boolean(document.querySelector("canvas"));

  const livingScenePresent =
    Boolean(
      document.querySelector(
        [
          "[data-mystic-reality]",
          "[data-mystic-reality-surface]",
          "[data-reality-surface]",
          "[data-reality-3d-surface]",
          "[data-mystic-living-reality]",
          "[data-living-reality]",
        ].join(","),
      ),
    );

  const documentReady =
    document.readyState === "interactive" ||
    document.readyState === "complete";

  return {
    canvasPresent,
    ready:
      documentReady &&
      canvasPresent &&
      livingScenePresent,
    livingScenePresent,
  };
}

export class BrowserEvidenceRuntimeSource
  implements EvidenceRuntimeSource
{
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
    const reality3D = inspectReality3D();

    return {
      capturedAt:
        new Date().toISOString(),

      source: {
        url:
          window.location.href,

        route:
          window.location.pathname,

        title:
          document.title,
      },

      document: {
        readyState:
          document.readyState,

        hasBody:
          Boolean(body),

        bodyChildCount:
          body?.children.length ?? 0,
      },

      runtime: {
        userAgent:
          navigator.userAgent,

        online:
          navigator.onLine,
      },

      rendering: {
        hasRenderableSurface:
          hasRenderableSurface(),

        reality3D,
      },

      health: {
        errors:
          [...this.errors],

        warnings:
          [...this.warnings],
      },
    };
  }
}