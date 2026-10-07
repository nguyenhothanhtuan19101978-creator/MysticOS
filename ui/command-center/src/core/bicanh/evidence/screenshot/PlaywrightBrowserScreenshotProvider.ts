import {
  chromium,
  type Browser,
  type Page,
} from "playwright";

import type {
  PlaywrightBrowserRuntimeOwner,
} from "../runtime/PlaywrightBrowserRuntimeOwner.js";

import type {
  EvidenceContentSnapshot,
} from "../content/EvidenceContentContract.js";

import type {
  EvidenceRuntimeSnapshot,
} from "../runtime/EvidenceRuntimeContract.js";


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

export interface PlaywrightBrowserScreenshotOptions {
  readonly cdpEndpoint?: string;
  readonly pageIndex?: number;
  readonly targetUrl?: string;
  readonly runtime?: PlaywrightBrowserRuntimeOwner;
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
    (value ?? "").replace(/\\\\s+/g, " ").trim();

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

  const isVisible = (element) => {
    if (!(element instanceof HTMLElement)) {
      return false;
    }

    const style = window.getComputedStyle(element);

    return (
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      Number(style.opacity) !== 0
    );
  };

  const elements = Array.from(
    document.querySelectorAll(TEXT_SELECTOR),
  )
    .filter(isVisible)
    .map((element) => {
      const text = clean(
        element.textContent ||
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
            ? clean(element.textContent)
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
 * Runtime inspection also executes entirely inside the real browser.
 *
 * Keeping it as a string prevents DOM globals from entering the Node
 * TypeScript compilation graph.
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



const realityCanvas =
  body?.querySelector(
    'canvas[data-reality-3d-canvas="true"]',
  );

const realityReady =
  body?.querySelector(
    '[data-reality-3d-ready="true"]',
  );

const livingRealityScene =
  body?.querySelector(
    '[data-mystic-living-reality-scene="complete"]',
  );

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
    canvasPresent: Boolean(realityCanvas),
    ready: Boolean(realityReady),
    livingScenePresent: Boolean(livingRealityScene),
  },
},

    health: {
      errors: [],
      warnings: [],
    },
  };
})()
`;

export class PlaywrightBrowserScreenshotProvider {
  private browser: Browser | null = null;

  private readonly options: PlaywrightBrowserScreenshotOptions;

  constructor(
    options: PlaywrightBrowserScreenshotOptions = {},
  ) {
    this.options = options;
  }

  async connect(): Promise<void> {
    if (this.options.runtime) {
      return;
    }

    const endpoint =
      this.options.cdpEndpoint ??
      "http://127.0.0.1:9222";

    this.browser =
      await chromium.connectOverCDP(endpoint);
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

    const contexts =
      this.browser.contexts();

    if (contexts.length === 0) {
      throw new Error(
        "REAL_BROWSER_NO_CONTEXT",
      );
    }

    const pages =
      contexts.flatMap(
        (context) => context.pages(),
      );

    if (pages.length === 0) {
      throw new Error(
        "REAL_BROWSER_NO_PAGE",
      );
    }

    const pageIndex =
      this.options.pageIndex ?? 0;

    const page =
      pages[pageIndex];

    if (!page) {
      throw new Error(
        `REAL_BROWSER_PAGE_NOT_FOUND: index=${pageIndex}`,
      );
    }

    return page;
  }

   async waitForRenderableSurface(): Promise<void> {
    const page = this.resolvePage();
    const methodStartedAt = Date.now();

    console.log(
      "=== REALITY SCREENSHOT: PAGE IDENTITY BEFORE WAIT ===",
      {
        url: page.url(),
      },
    );

    const titleStartedAt = Date.now();
    const title = await page.title();

    console.log(
      "=== REALITY SCREENSHOT: PAGE TITLE COMPLETE ===",
      {
        title,
        elapsedMs: Date.now() - titleStartedAt,
        methodElapsedMs: Date.now() - methodStartedAt,
      },
    );

    const diagnosticStartedAt = Date.now();

    const diagnostic =
      await page.evaluate(`
        (() => ({
          href: window.location.href,
          readyState: document.readyState,
          bodyChildCount: document.body?.children.length ?? 0,
          rootChildCount:
            document.getElementById("root")?.children.length ?? 0,
          canvasCount:
            document.querySelectorAll("canvas").length,
          realityCanvasCount:
            document.querySelectorAll(
              'canvas[data-reality-3d-canvas="true"]',
            ).length,
          realitySurfaceCount:
            document.querySelectorAll(
              "[data-reality-3d-surface]",
            ).length,
          realityReady:
            Boolean(
              document.querySelector(
                '[data-reality-3d-ready="true"]',
              ),
            ),
        }))()
      `);

    console.log(
      "=== REALITY SCREENSHOT: PAGE IDENTITY DOM ===",
      diagnostic,
    );

    console.log(
      "=== REALITY SCREENSHOT: PAGE DIAGNOSTIC COMPLETE ===",
      {
        elapsedMs: Date.now() - diagnosticStartedAt,
        methodElapsedMs: Date.now() - methodStartedAt,
      },
    );

    const timeoutMs = 10000;
    const startedAt = Date.now();

    console.log(
      "=== REALITY SCREENSHOT: WAIT FOR REALITY SURFACE ===",
      {
        timeoutMs,
        currentUrl: page.url(),
      },
    );

    console.log(
      "=== REALITY SCREENSHOT: BEFORE SURFACE EVALUATE ===",
      {
        elapsedMs: Date.now() - startedAt,
      },
    );

    const surfaceObserved =
      await page.evaluate(
        ({ timeoutMs }) =>
          new Promise<boolean>((resolve) => {
            const selector =
              '[data-reality-3d-surface="true"]';

            const isReady = () =>
              Boolean(
                document.querySelector(selector),
              );

            if (isReady()) {
              resolve(true);
              return;
            }

            const observer =
              new MutationObserver(() => {
                if (isReady()) {
                  observer.disconnect();
                  resolve(true);
                }
              });

            const root =
              document.getElementById("root") ??
              document.body;

            observer.observe(root, {
              childList: true,
              subtree: true,
            });

            window.setTimeout(() => {
              observer.disconnect();
              resolve(false);
            }, timeoutMs);
          }),
        { timeoutMs },
      );

    console.log(
      "=== REALITY SCREENSHOT: BROWSER DOM OBSERVER RESULT ===",
      {
        surfaceObserved,
        elapsedMs:
          Date.now() - startedAt,
      },
    );

    if (!surfaceObserved) {
      throw new Error(
        "REALITY_SURFACE_NOT_PRESENT_IN_PAGE_DOM",
      );
    }

    console.log(
      "=== REALITY SCREENSHOT: REALITY SURFACE OBSERVED ===",
      {
        elapsedMs:
          Date.now() - startedAt,
      },
    );
  }

 async captureContent():
    Promise<EvidenceContentSnapshot> {
    const page =
      this.resolvePage();

    const result =
      await page.evaluate(
        CAPTURE_CONTENT_SCRIPT,
      );

    return result as EvidenceContentSnapshot;
  }

  async capture():
    Promise<RealBrowserScreenshot> {
    const page =
      this.resolvePage();

    console.log(
      "=== REALITY SCREENSHOT: CAPTURE START ===",
      {
        currentUrl: page.url(),
        targetUrl: this.options.targetUrl,
      },
    );

    if (this.options.targetUrl) {
      console.log(
        "=== REALITY SCREENSHOT: BEFORE GOTO ===",
        {
          targetUrl: this.options.targetUrl,
        },
      );

      await page.goto(
        this.options.targetUrl,
        {
          waitUntil:
            "domcontentloaded",
        },
      );

      console.log(
        "=== REALITY SCREENSHOT: AFTER GOTO ===",
        {
          url: page.url(),
        },
      );
    }
console.log(
  "=== REALITY SCREENSHOT: PRE-SCREENSHOT DOM ===",
  await page.evaluate(`
    (() => ({
      readyState:
        document.readyState,

      canvasCount:
        document.querySelectorAll("canvas").length,

      realityCanvasCount:
        document.querySelectorAll(
          'canvas[data-reality-3d-canvas="true"]',
        ).length,

      realitySurfaceCount:
        document.querySelectorAll(
          "[data-reality-3d-surface]",
        ).length,

      realityReady:
        Boolean(
          document.querySelector(
            '[data-reality-3d-ready="true"]',
          ),
        ),
    }))()
  `),
);

console.log(
  "=== REALITY SCREENSHOT: BEFORE ADD STYLE TAG ===",
);

await page.addStyleTag({
  content: `
    canvas[data-reality-3d-canvas="true"] {
      visibility: hidden !important;
    }
  `,
});
console.log(
  "=== REALITY SCREENSHOT: AFTER ADD STYLE TAG ===",
);

console.log(
  "=== REALITY SCREENSHOT: CANVAS HIDDEN ===",
);


console.log(
  "=== REALITY SCREENSHOT: BEFORE PAGE SCREENSHOT ===",
  {
    startedAt: Date.now(),
  },
);

const screenshotStartedAt = Date.now();

const buffer =
  await page.screenshot({
    type: "png",
    clip: {
      x: 0,
      y: 0,
      width: 1,
      height: 1,
    },
    timeout: 5000,
  });

console.log(
  "=== REALITY SCREENSHOT: AFTER PAGE SCREENSHOT ===",
  {
    bytes: buffer.length,
    elapsedMs:
      Date.now() - screenshotStartedAt,
  },
);

const viewport =
  page.viewportSize();

    console.log(
      "=== REALITY SCREENSHOT: AFTER VIEWPORT ===",
      {
        viewport,
      },
    );

    const dimensions =
      viewport ??
      await page.evaluate(`
        ({
          width: window.innerWidth,
          height: window.innerHeight,
        })
      `) as {
        width: number;
        height: number;
      };

    console.log(
      "=== REALITY SCREENSHOT: AFTER DIMENSIONS ===",
      {
        dimensions,
      },
    );

    const result = {
      imageData:
        `data:image/png;base64,${buffer.toString("base64")}`,

      mimeType:
        "image/png" as const,

      url:
        page.url(),

      title:
        await page.title(),

      capturedAt:
        new Date().toISOString(),

      viewport: {
        width:
          dimensions.width,

        height:
          dimensions.height,
      },
    };

    console.log(
      "=== REALITY SCREENSHOT: CAPTURE COMPLETE ===",
      {
        bytes: buffer.length,
        url: result.url,
        title: result.title,
      },
    );

    return result;
  }

  async captureRuntime():
    Promise<EvidenceRuntimeSnapshot> {
    const page =
      this.resolvePage();

    const result =
      await page.evaluate(
        CAPTURE_RUNTIME_SCRIPT,
      );

    return result as EvidenceRuntimeSnapshot;
  }

  async disconnect():
    Promise<void> {
    if (this.options.runtime) {
      return;
    }

    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}
