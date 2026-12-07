import { chromium, type Browser, type Page } from "playwright";

import type { PlaywrightBrowserRuntimeOwner } from "../runtime/PlaywrightBrowserRuntimeOwner.js";

import type { EvidenceContentSnapshot } from "../content/EvidenceContentContract.js";

import type { EvidenceRuntimeSnapshot } from "../runtime/EvidenceRuntimeContract.js";

export interface RealBrowserScreenshot {
  readonly imageData: string;
  readonly mimeType: "image/png";
  readonly url: string;
  readonly title: string;
  readonly capturedAt: string;
  readonly viewport: {
    readonly width: number;
    readonly height: number;
  };
}
/**
 * Prevents sensitive browser URLs from leaking into diagnostic logs.
 * Full URLs remain available in evidence artifacts for provenance.
 */
function getSafeDiagnosticUrl(): string {
  return "[URL_REDACTED]";
}

export interface PlaywrightBrowserScreenshotOptions {
  readonly cdpEndpoint?: string;
  readonly pageIndex?: number;
  readonly targetUrl?: string;
  readonly runtime?: PlaywrightBrowserRuntimeOwner;
  readonly diagnosticLabel?: string;
}

/**
 * Browser-page code is intentionally kept as runtime JavaScript.
 *
 * This module is also reachable from the Vite/Node configuration graph.
 * Therefore Node TypeScript compilation must not require DOM libraries.
 *
 * The script is executed by Playwright inside the real browser page.
 */
const CAPTURE_CONTENT_SCRIPT = `
(() => {
  const TEXT_SELECTOR =
    "h1,h2,h3,h4,h5,h6,p,button,a,input,textarea,select,[role='button'],[role='status'],[aria-label]";

  const clean = (value) =>
    (value ?? "").replace(/\\s+/g, " ").trim();

  const classify = (element) => {
    const tag = element.tagName.toLowerCase();
    const role = element.getAttribute("role");

    if (/^h[1-6]$/.test(tag)) return "heading";
    if (tag === "button" || role === "button") return "button";
    if (tag === "a") return "link";

    if (
      tag === "input" ||
      tag === "textarea" ||
      tag === "select"
    ) {
      return "input";
    }

    if (role === "status") return "status";
    if (tag === "p") return "paragraph";

    return "other";
  };

  const isVisibleInViewport = (element) => {
    if (!(element instanceof HTMLElement)) {
      return false;
    }

    const rect = element.getBoundingClientRect();
    if (
      rect.width <= 0 ||
      rect.height <= 0 ||
      rect.right <= 0 ||
      rect.bottom <= 0 ||
      rect.left >= window.innerWidth ||
      rect.top >= window.innerHeight
    ) {
      return false;
    }

    let ancestor = element;
    while (ancestor instanceof HTMLElement) {
      const style = window.getComputedStyle(ancestor);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.visibility === "collapse" ||
        Number(style.opacity) <= 0 ||
        style.contentVisibility === "hidden"
      ) {
        return false;
      }
      ancestor = ancestor.parentElement;
    }

    return true;
  };

  const elements = Array.from(
    document.querySelectorAll(TEXT_SELECTOR),
  )
    .filter(isVisibleInViewport)
    .map((element) => {
      const text = clean(
        element.innerText ||
          element.getAttribute("aria-label") ||
          (
            element instanceof HTMLInputElement
              ? element.value
              : ""
          ),
      );

      if (!text) {
        return null;
      }

      const role =
        element.getAttribute("role") ?? undefined;

      const accessibleName =
        element.getAttribute("aria-label") ??
        (
          element instanceof HTMLButtonElement
            ? clean(element.innerText)
            : undefined
        );

      return {
        kind: classify(element),
        text,
        role,
        accessibleName,
      };
    })
    .filter(Boolean);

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

    visibleText: clean(
      elements
        .map((element) => element.text)
        .filter(Boolean)
        .join("\\n"),
    ),

    headings,

    elements,

    counts: {
      headings: headings.length,
      interactive: interactive.length,
      totalElements: elements.length,
    },
  };
})()
`;

/**
 * Runtime inspection executes entirely inside the real browser.
 * Keeping it as a string prevents DOM globals from entering the
 * Node TypeScript compilation graph.
 */
const CAPTURE_RUNTIME_SCRIPT = `
(() => {
  const body = document.body;

  const hasRenderableSurface = Boolean(
    body?.querySelector(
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

  const realitySurfaces = Array.from(
    body?.querySelectorAll(
      '[data-reality-3d-surface="true"]',
    ) ?? [],
  );

  const canvasPresent = realitySurfaces.some((surface) =>
    Boolean(
      surface.querySelector(
        'canvas[data-reality-3d-canvas="true"]',
      ),
    ),
  );

  const livingScenePresent = realitySurfaces.some(
    (surface) =>
      surface.getAttribute("data-mystic-living-reality-scene") ===
      "mounted",
  );

  const ready = realitySurfaces.some((surface) => {
    const canvas = surface.querySelector(
      'canvas[data-reality-3d-canvas="true"]',
    );

    return Boolean(
      canvas &&
      surface.getAttribute("data-mystic-living-reality-scene") ===
        "mounted" &&
      surface.getAttribute("data-reality-3d-context-valid") ===
        "true" &&
      surface.getAttribute("data-reality-3d-frame-rendered") ===
        "true" &&
      surface.getAttribute("data-reality-3d-ready") ===
        "true"
    );
  });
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
      hasRenderableSurface,

      reality3D: {
        canvasPresent,
        ready,
        livingScenePresent,
      },
    },

    health: {
      errors: [],
      warnings: [],
    },
  };
})()
`;

const WAIT_FOR_RENDERABLE_SURFACE_SCRIPT = `
(() => {
  const isVisibleInViewport = (element) => {
    if (!(element instanceof HTMLElement)) {
      return false;
    }

    const rect = element.getBoundingClientRect();
    if (
      rect.width <= 0 ||
      rect.height <= 0 ||
      rect.right <= 0 ||
      rect.bottom <= 0 ||
      rect.left >= window.innerWidth ||
      rect.top >= window.innerHeight
    ) {
      return false;
    }

    let ancestor = element;
    while (ancestor instanceof HTMLElement) {
      const style = window.getComputedStyle(ancestor);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.visibility === "collapse" ||
        Number(style.opacity) <= 0 ||
        style.contentVisibility === "hidden"
      ) {
        return false;
      }
      ancestor = ancestor.parentElement;
    }

    return true;
  };

  const visibleTextExists = Array.from(
    document.querySelectorAll(
      "h1,h2,h3,h4,h5,h6,p,button,a,input,textarea,select,[role='button'],[role='status'],[aria-label]",
    ),
  ).some((element) => {
    if (!isVisibleInViewport(element)) {
      return false;
    }

    const text =
      element.innerText?.trim() ??
      element.getAttribute("aria-label")?.trim() ??
      "";

    const inputValue =
      element instanceof HTMLInputElement
        ? element.value.trim()
        : "";

    return text.length > 0 || inputValue.length > 0;
  });

  const visibleCanvasExists = Array.from(
    document.querySelectorAll("canvas"),
  ).some(isVisibleInViewport);

  const visibleRealitySurfaceExists = Array.from(
    document.querySelectorAll("[data-reality-3d-surface]"),
  ).some(isVisibleInViewport);

  return (
    visibleTextExists ||
    visibleCanvasExists ||
    visibleRealitySurfaceExists
  );
})()
`;

const RENDERABLE_SURFACE_DIAGNOSTIC_SCRIPT = `
(() => {
  const describeElement = (element) => {
    if (!element) return null;

    const rect = element.getBoundingClientRect();
    const style = window.getComputedStyle(element);

    const ancestors = [];
    let parent = element.parentElement;

    while (parent) {
      const parentRect = parent.getBoundingClientRect();
      const parentStyle = window.getComputedStyle(parent);

      ancestors.push({
        tag: parent.tagName,
        id: parent.id,
        className:
          typeof parent.className === "string"
            ? parent.className
            : "",
        rect: {
          x: parentRect.x,
          y: parentRect.y,
          top: parentRect.top,
          right: parentRect.right,
          bottom: parentRect.bottom,
          width: parentRect.width,
          height: parentRect.height,
        },
        style: {
          display: parentStyle.display,
          visibility: parentStyle.visibility,
          opacity: parentStyle.opacity,
          position: parentStyle.position,
          contentVisibility: parentStyle.contentVisibility,
        },
      });

      parent = parent.parentElement;
    }

    return {
      tag: element.tagName,
      id: element.id,
      className:
        typeof element.className === "string"
          ? element.className
          : "",
      rect: {
        x: rect.x,
        y: rect.y,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
      },
      style: {
        display: style.display,
        visibility: style.visibility,
        opacity: style.opacity,
        position: style.position,
        contentVisibility: style.contentVisibility,
      },
      ancestors,
    };
  };

  return {
  url: "[URL_REDACTED]",
  readyState: document.readyState,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
    },
    bodyTextLength: document.body?.innerText.trim().length ?? 0,
    rootChildCount:
      document.getElementById("root")?.children.length ?? 0,
    canvasCount: document.querySelectorAll("canvas").length,
    realitySurfaceCount: document.querySelectorAll(
      "[data-reality-3d-surface]",
    ).length,
    documentElement: describeElement(document.documentElement),
    body: describeElement(document.body),
    targets: {
      realityContent: (() => {
        const element = document.querySelector(
          "[data-reality-e2e-content]",
        );

        return {
          present: Boolean(element),
          text: element?.textContent?.trim() ?? null,
          element: describeElement(element),
        };
      })(),
      canvas: describeElement(document.querySelector("canvas")),
      realitySurface: describeElement(
        document.querySelector("[data-reality-3d-surface]"),
      ),
    },
  };
})()
`;

const WAIT_FOR_VISIBLE_CONTENT_SCRIPT = `
(() => {
  const selector =
    "h1,h2,h3,h4,h5,h6,p,button,a,input,textarea,select,[role='button'],[role='status'],[aria-label]";

  const isVisibleInViewport = (element) => {
    if (!(element instanceof HTMLElement)) {
      return false;
    }

    const rect = element.getBoundingClientRect();
    if (
      rect.width <= 0 ||
      rect.height <= 0 ||
      rect.right <= 0 ||
      rect.bottom <= 0 ||
      rect.left >= window.innerWidth ||
      rect.top >= window.innerHeight
    ) {
      return false;
    }

    let ancestor = element;
    while (ancestor instanceof HTMLElement) {
      const style = window.getComputedStyle(ancestor);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.visibility === "collapse" ||
        Number(style.opacity) <= 0 ||
        style.contentVisibility === "hidden"
      ) {
        return false;
      }
      ancestor = ancestor.parentElement;
    }

    return true;
  };

  const visibleTextExists = Array.from(
    document.querySelectorAll(selector),
  ).some((element) => {
    if (!isVisibleInViewport(element)) {
      return false;
    }

    const text = element.innerText?.trim() ?? "";
    const accessibleName = element.getAttribute("aria-label")?.trim() ?? "";

    const inputValue =
      element instanceof HTMLInputElement
        ? element.value.trim()
        : element instanceof HTMLTextAreaElement
          ? element.value.trim()
          : element instanceof HTMLSelectElement
            ? element.value.trim()
            : "";

    return (
      text.length > 0 ||
      accessibleName.length > 0 ||
      inputValue.length > 0
    );
  });

  if (visibleTextExists) {
    return true;
  }

  // The MysticOS SPA has a #root mount point. When it exists, wait for its
  // actual visible UI before screenshotting instead of accepting the early
  // WebGL canvas alone. Standalone canvas-only pages without an app root are
  // still valid screenshot targets.
  if (document.getElementById("root")) {
    return false;
  }

  return Array.from(
    document.querySelectorAll("canvas,[data-reality-3d-surface]"),
  ).some(isVisibleInViewport);
})()
`;

export class PlaywrightBrowserScreenshotProvider {
  private browser: Browser | null = null;

  private readonly options: PlaywrightBrowserScreenshotOptions;

  constructor(options: PlaywrightBrowserScreenshotOptions = {}) {
    this.options = options;
  }

  async connect(): Promise<void> {
    if (this.options.runtime) {
      return;
    }

    const endpoint = this.options.cdpEndpoint ?? "http://127.0.0.1:9222";

    this.browser = await chromium.connectOverCDP(endpoint);
  }

  private resolvePage(): Page {
    if (this.options.runtime) {
      return this.options.runtime.page();
    }

    if (!this.browser) {
      throw new Error(
        "REAL_BROWSER_NOT_CONNECTED: connect() must be called before capture().",
      );
    }

    const contexts = this.browser.contexts();

    if (contexts.length === 0) {
      throw new Error("REAL_BROWSER_NO_CONTEXT");
    }

    const pages = contexts.flatMap((context) => context.pages());

    if (pages.length === 0) {
      throw new Error("REAL_BROWSER_NO_PAGE");
    }

    const pageIndex = this.options.pageIndex ?? 0;
    const page = pages[pageIndex];

    if (!page) {
      throw new Error(`REAL_BROWSER_PAGE_NOT_FOUND: index=${pageIndex}`);
    }

    return page;
  }

  async waitForRenderableSurface(): Promise<void> {
    const page = this.resolvePage();
    const startedAt = Date.now();
    const timeoutMs = 10000;
    const diagnosticLabel =
      this.options.diagnosticLabel ?? "unlabelled-browser";

    console.log("=== REALITY SCREENSHOT: WAIT FOR RENDERABLE PAGE ===", {
      diagnosticLabel,
      timeoutMs,
      currentUrl: getSafeDiagnosticUrl(),
    });

    try {
      await page.waitForFunction(
        WAIT_FOR_RENDERABLE_SURFACE_SCRIPT,
        undefined,
        { timeout: timeoutMs },
      );
    } catch (error) {
      const diagnostic = await page.evaluate(
        RENDERABLE_SURFACE_DIAGNOSTIC_SCRIPT,
      );

      console.error("=== REALITY SCREENSHOT: RENDERABLE PAGE TIMEOUT ===", {
        diagnosticLabel,
        timeoutMs,
        elapsedMs: Date.now() - startedAt,
        failureName: error instanceof Error ? error.name : "UnknownError",
        diagnostic,
      });

      throw new Error("REALITY_PAGE_NOT_RENDERABLE", {
        cause: error,
      });
    }

    console.log("=== REALITY SCREENSHOT: RENDERABLE PAGE CONFIRMED ===", {
      diagnosticLabel,
      elapsedMs: Date.now() - startedAt,
      currentUrl: getSafeDiagnosticUrl(),
    });
  }

  async captureContent(): Promise<EvidenceContentSnapshot> {
    const page = this.resolvePage();

    await this.waitForRenderableSurface();

    const visibleContentWaitStartedAt = Date.now();

    try {
      await page.waitForFunction(WAIT_FOR_VISIBLE_CONTENT_SCRIPT, undefined, {
        timeout: 5000,
      });
      console.log("=== REALITY CONTENT: VISIBLE CONTENT CONFIRMED ===", {
        diagnosticLabel: this.options.diagnosticLabel ?? "unlabelled-browser",
        timeoutMs: 5000,
        elapsedMs: Date.now() - visibleContentWaitStartedAt,
      });
    } catch (error) {
      const diagnostic = await page
        .evaluate(RENDERABLE_SURFACE_DIAGNOSTIC_SCRIPT)
        .catch((diagnosticError) => ({
          unavailable: true,
          message:
            diagnosticError instanceof Error
              ? diagnosticError.message
              : String(diagnosticError),
        }));

      console.error(
        "=== REALITY CONTENT: VISIBLE CONTENT NOT READY ===",
        JSON.stringify({
          diagnosticLabel: this.options.diagnosticLabel ?? "unlabelled-browser",
          timeoutMs: 5000,
          elapsedMs: Date.now() - visibleContentWaitStartedAt,
          url: getSafeDiagnosticUrl(),
          failureName: error instanceof Error ? error.name : "UnknownError",
          diagnostic,
        }),
      );

      throw new Error("REALITY_CONTENT_NOT_CAPTURED");
    }

    const result = (await page.evaluate(
      CAPTURE_CONTENT_SCRIPT,
    )) as EvidenceContentSnapshot;

    if (
      typeof result.visibleText !== "string" ||
      result.visibleText.trim().length === 0 ||
      !Array.isArray(result.elements) ||
      result.elements.length === 0 ||
      !result.counts ||
      result.counts.totalElements !== result.elements.length
    ) {
      throw new Error("REALITY_CONTENT_NOT_CAPTURED");
    }

    return result;
  }

  /**
   * Captures the current page.
   *
   * The caller must invoke waitForRenderableSurface() before capture().
   * This avoids repeating the same potentially expensive readiness wait
   * in the producer and screenshot provider.
   */
  async capture(): Promise<RealBrowserScreenshot> {
    const page = this.resolvePage();

    console.log("=== REALITY SCREENSHOT: CAPTURE START ===", {
      currentUrl: getSafeDiagnosticUrl(),
      targetUrl: this.options.targetUrl
        ? getSafeDiagnosticUrl()
        : "[URL_REDACTED]",
    });

    if (this.options.targetUrl) {
      console.log("=== REALITY SCREENSHOT: BEFORE GOTO ===", {
        targetUrl: getSafeDiagnosticUrl(),
      });

      await page.goto(this.options.targetUrl, {
        waitUntil: "domcontentloaded",
      });

      console.log("=== REALITY SCREENSHOT: AFTER GOTO ===", {
        url: getSafeDiagnosticUrl(),
      });

      // Navigation invalidates the previous readiness check.
      await this.waitForRenderableSurface();
    }

    // Do not take the screenshot merely because a WebGL canvas exists.
    // The app may mount its actual command surface asynchronously after the
    // reality canvas, which otherwise produces a blank PNG paired with a
    // later, populated DOM snapshot.
    const visibleContentWaitStartedAt = Date.now();

    try {
      await page.waitForFunction(WAIT_FOR_VISIBLE_CONTENT_SCRIPT, undefined, {
        timeout: 10000,
      });
      console.log("=== REALITY SCREENSHOT: VISIBLE CONTENT CONFIRMED ===", {
        diagnosticLabel: this.options.diagnosticLabel ?? "unlabelled-browser",
        timeoutMs: 10000,
        elapsedMs: Date.now() - visibleContentWaitStartedAt,
      });

      // Allow the browser to complete layout and at least two
      // animation frames before capturing the screenshot.
      //
      // Do not impose a fixed 3D wait here:
      // Browser Reality Proof also supports HTML-only pages
      // and standalone canvas screenshots.
      await page.evaluate(
        () =>
          new Promise<void>((resolve) => {
            const browser = globalThis as unknown as {
              requestAnimationFrame: (callback: () => void) => number;
            };

            browser.requestAnimationFrame(() => {
              browser.requestAnimationFrame(() => resolve());
            });
          }),
      );

      // Wait for document fonts without introducing an artificial
      // five-second delay for generic browser screenshots.
      await page.evaluate(() => {
        const browser = globalThis as unknown as {
          document: {
            fonts: {
              ready: Promise<unknown>;
            };
          };
        };

        return browser.document.fonts.ready.then(() => undefined);
      });
    } catch (error) {
      const diagnostic = await page
        .evaluate(RENDERABLE_SURFACE_DIAGNOSTIC_SCRIPT)
        .catch((diagnosticError) => ({
          unavailable: true,
          message:
            diagnosticError instanceof Error
              ? diagnosticError.message
              : String(diagnosticError),
        }));

      console.error(
        "=== REALITY SCREENSHOT: VISIBLE CONTENT NOT READY ===",
        JSON.stringify({
          diagnosticLabel: this.options.diagnosticLabel ?? "unlabelled-browser",
          timeoutMs: 10000,
          elapsedMs: Date.now() - visibleContentWaitStartedAt,
          url: getSafeDiagnosticUrl(),
          failureName: error instanceof Error ? error.name : "UnknownError",
          diagnostic,
        }),
      );
      throw new Error("REALITY_SCREENSHOT_CONTENT_NOT_READY");
    }
    const preScreenshotDiagnostic = await page.evaluate(() => ({
      readyState: document.readyState,
      bodyTextLength: document.body?.innerText.trim().length ?? 0,
      rootChildCount: document.getElementById("root")?.children.length ?? 0,
      canvasCount: document.querySelectorAll("canvas").length,
      realityCanvasCount: document.querySelectorAll(
        'canvas[data-reality-3d-canvas="true"]',
      ).length,
      realitySurfaceCount: document.querySelectorAll(
        "[data-reality-3d-surface]",
      ).length,
      realityReady: Boolean(
        document.querySelector('[data-reality-3d-ready="true"]'),
      ),
    }));
    console.log(
      "=== REALITY SCREENSHOT: PRE-SCREENSHOT DOM ===",
      JSON.stringify(preScreenshotDiagnostic),
    );
    console.log("=== REALITY SCREENSHOT: BEFORE PAGE SCREENSHOT ===", {
      startedAt: Date.now(),
    });

    const screenshotStartedAt = Date.now();

    let buffer: Buffer;

    try {
      buffer = await page.screenshot({
        type: "png",
        fullPage: false,
        timeout: 15000,
      });
      console.log("=== REALITY SCREENSHOT: PAGE SCREENSHOT COMPLETE ===", {
        elapsedMs: Date.now() - screenshotStartedAt,
        bytes: buffer.length,
      });
    } catch (error) {
      const diagnostic =
        error instanceof Error
          ? {
              name: error.name,
              message: error.message.slice(0, 1000),
            }
          : {
              name: "UnknownError",
              message: "Screenshot failed with a non-Error value",
            };

      console.error(
        "=== REALITY SCREENSHOT: PAGE SCREENSHOT FAILED ===",
        diagnostic,
      );

      throw error;
    }

    const viewport = page.viewportSize();

    const dimensions =
      viewport ??
      ((await page.evaluate(`
        ({
          width: window.innerWidth,
          height: window.innerHeight,
        })
      `)) as {
        width: number;
        height: number;
      });

    const result: RealBrowserScreenshot = {
      imageData: `data:image/png;base64,${buffer.toString("base64")}`,
      mimeType: "image/png",
      url: page.url(),
      title: await page.title(),
      capturedAt: new Date().toISOString(),
      viewport: {
        width: dimensions.width,
        height: dimensions.height,
      },
    };

    console.log("=== REALITY SCREENSHOT: CAPTURE COMPLETE ===", {
      bytes: buffer.length,
      url: getSafeDiagnosticUrl(),
      title: result.title,
    });
    return result;
  }

  async captureRuntime(): Promise<EvidenceRuntimeSnapshot> {
    const page = this.resolvePage();

    const result = await page.evaluate(CAPTURE_RUNTIME_SCRIPT);

    return result as EvidenceRuntimeSnapshot;
  }

  async disconnect(): Promise<void> {
    if (this.options.runtime) {
      return;
    }

    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}
