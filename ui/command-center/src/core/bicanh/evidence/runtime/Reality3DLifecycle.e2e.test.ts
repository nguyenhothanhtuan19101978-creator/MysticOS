
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from "vitest";

import type { Page } from "playwright";

import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../../../test/e2e/ViteE2ERuntime";

import { PlaywrightBrowserRuntimeOwner } from "./PlaywrightBrowserRuntimeOwner";

const REALITY_TARGET_URL =
  "http://127.0.0.1:5174/e2e-reality.html";

const REALITY_SURFACE =
  '[data-reality-3d-surface="true"]';

const REALITY_CANVAS =
  'canvas[data-reality-3d-canvas="true"]';

const REALITY_READY =
  '[data-reality-3d-ready="true"]';

const WAIT_TIMEOUT_MS = 20_000;

const UNMOUNT_EVENT =
  "mysticos:reality-e2e:unmount";

async function withRealityPage(
  operation: (page: Page) => Promise<void>,
): Promise<void> {
  const owner = new PlaywrightBrowserRuntimeOwner({
    targetUrl: REALITY_TARGET_URL,
    allowedTargetHosts: ["127.0.0.1"],
    headless: true,
    diagnosticLabel: "reality-3d-lifecycle-e2e",
  });

  try {
    await owner.start();

    await operation(owner.page());
  } finally {
    await owner.stop();
  }
}

async function waitForRealityReady(
  page: Page,
): Promise<void> {
  await page.locator(REALITY_SURFACE).waitFor({
    state: "attached",
    timeout: WAIT_TIMEOUT_MS,
  });

  await page.locator(REALITY_CANVAS).waitFor({
    state: "attached",
    timeout: WAIT_TIMEOUT_MS,
  });

  await page.locator(REALITY_READY).waitFor({
    state: "attached",
    timeout: WAIT_TIMEOUT_MS,
  });
}

async function readRealityState(page: Page) {
  return page.evaluate(() => {
    const surface = document.querySelector<HTMLElement>(
      '[data-reality-3d-surface="true"]',
    );

    const canvas = surface?.querySelector<HTMLCanvasElement>(
      'canvas[data-reality-3d-canvas="true"]',
    );

    const gl =
      canvas?.getContext("webgl2") ??
      canvas?.getContext("webgl");

    return {
      surfaceMounted: Boolean(surface),
      canvasMounted: Boolean(canvas),

      contextAvailable: Boolean(gl),
      contextLost: gl?.isContextLost() ?? true,

      contextValid:
        surface?.getAttribute(
          "data-reality-3d-context-valid",
        ) === "true",

      frameRendered:
        surface?.getAttribute(
          "data-reality-3d-frame-rendered",
        ) === "true",

      ready:
        surface?.getAttribute(
          "data-reality-3d-ready",
        ) === "true",

      sceneMounted:
        surface?.getAttribute(
          "data-mystic-living-reality-scene",
        ) === "mounted",
    };
  });
}

async function waitForRealityCleanup(
  page: Page,
): Promise<void> {
  await page.waitForFunction(() => {
    const root = document.getElementById("root");

    return (
      root?.children.length === 0 &&
      document.querySelector(
        '[data-reality-3d-surface="true"]',
      ) === null &&
      document.querySelector(
        'canvas[data-reality-3d-canvas="true"]',
      ) === null &&
      document.querySelector(
        '[data-reality-3d-ready="true"]',
      ) === null &&
      document.querySelector(
        '[data-reality-3d-context-valid="true"]',
      ) === null &&
      document.querySelector(
        '[data-reality-3d-frame-rendered="true"]',
      ) === null &&
      document.querySelector(
        '[data-mystic-living-reality-scene="mounted"]',
      ) === null
    );
  }, undefined, {
    timeout: WAIT_TIMEOUT_MS,
  });
}

describe("Reality 3D browser lifecycle", () => {
  beforeAll(async () => {
    await startViteE2ERuntime();
  }, 30_000);

  afterAll(async () => {
    await stopViteE2ERuntime();
  }, 30_000);

  it(
    "becomes ready only after WebGL, scene mount and renderer frame",
    async () => {
      await withRealityPage(async (page) => {
        await waitForRealityReady(page);

        const state = await readRealityState(page);

        expect(state.surfaceMounted).toBe(true);
        expect(state.canvasMounted).toBe(true);

        expect(state.contextAvailable).toBe(true);
        expect(state.contextLost).toBe(false);

        expect(state.contextValid).toBe(true);
        expect(state.sceneMounted).toBe(true);
        expect(state.frameRendered).toBe(true);
        expect(state.ready).toBe(true);
      });
    },
    60_000,
  );

  it(
    "withdraws readiness on context loss and restores it after a new frame",
    async (testContext) => {
      await withRealityPage(async (page) => {
        await waitForRealityReady(page);

        // Acquire the extension BEFORE losing the context.
        // Keep the same extension object for restoration.
        const extensionAvailable = await page.evaluate(() => {
          const canvas = document.querySelector<HTMLCanvasElement>(
            'canvas[data-reality-3d-canvas="true"]',
          );

          const gl =
            canvas?.getContext("webgl2") ??
            canvas?.getContext("webgl");

          if (!gl) {
            return false;
          }

          const extension = gl.getExtension(
            "WEBGL_lose_context",
          );

          if (!extension) {
            return false;
          }

          (
            window as typeof window & {
              __realityLoseContextExtension?: WEBGL_lose_context;
            }
          ).__realityLoseContextExtension = extension;

          return true;
        });

        if (!extensionAvailable) {
          testContext.skip(
            "WEBGL_lose_context is unavailable in this browser environment.",
          );
        }

        // Trigger actual WebGL context loss.
        await page.evaluate(() => {
          const extension = (
            window as typeof window & {
              __realityLoseContextExtension?: WEBGL_lose_context;
            }
          ).__realityLoseContextExtension;

          if (!extension) {
            throw new Error(
              "Stored WEBGL_lose_context extension is unavailable",
            );
          }

          extension.loseContext();
        });

        // Wait until the browser reports context loss AND
        // the renderer withdraws all readiness markers.
        await page.waitForFunction(() => {
          const surface = document.querySelector<HTMLElement>(
            '[data-reality-3d-surface="true"]',
          );

          const canvas = surface?.querySelector<HTMLCanvasElement>(
            'canvas[data-reality-3d-canvas="true"]',
          );

          const gl =
            canvas?.getContext("webgl2") ??
            canvas?.getContext("webgl");

          return (
            gl?.isContextLost() === true &&
            surface?.hasAttribute(
              "data-reality-3d-context-valid",
            ) === false &&
            surface?.hasAttribute(
              "data-reality-3d-frame-rendered",
            ) === false &&
            surface?.hasAttribute(
              "data-reality-3d-ready",
            ) === false
          );
        }, undefined, {
          timeout: WAIT_TIMEOUT_MS,
        });

        const lostState = await readRealityState(page);

        expect(lostState.contextLost).toBe(true);
        expect(lostState.contextValid).toBe(false);
        expect(lostState.frameRendered).toBe(false);
        expect(lostState.ready).toBe(false);

        // Restore using the previously acquired extension.
        await page.evaluate(() => {
          const extension = (
            window as typeof window & {
              __realityLoseContextExtension?: WEBGL_lose_context;
            }
          ).__realityLoseContextExtension;

          if (!extension) {
            throw new Error(
              "Stored WEBGL_lose_context extension is unavailable during restoration",
            );
          }

          extension.restoreContext();
        });

        // Readiness must return only after the context is restored
        // and a new renderer frame has been observed.
        await page.waitForFunction(() => {
          const surface = document.querySelector<HTMLElement>(
            '[data-reality-3d-surface="true"]',
          );

          const canvas = surface?.querySelector<HTMLCanvasElement>(
            'canvas[data-reality-3d-canvas="true"]',
          );

          const gl =
            canvas?.getContext("webgl2") ??
            canvas?.getContext("webgl");

          return (
            Boolean(gl) &&
            gl?.isContextLost() === false &&
            surface?.getAttribute(
              "data-reality-3d-context-valid",
            ) === "true" &&
            surface?.getAttribute(
              "data-reality-3d-frame-rendered",
            ) === "true" &&
            surface?.getAttribute(
              "data-reality-3d-ready",
            ) === "true"
          );
        }, undefined, {
          timeout: WAIT_TIMEOUT_MS,
        });

        const restoredState = await readRealityState(page);

        expect(restoredState.contextLost).toBe(false);
        expect(restoredState.contextValid).toBe(true);
        expect(restoredState.frameRendered).toBe(true);
        expect(restoredState.sceneMounted).toBe(true);
        expect(restoredState.ready).toBe(true);
      });
    },
    60_000,
  );

  it(
    "cleans up Reality markers when the React root unmounts",
    async () => {
      await withRealityPage(async (page) => {
        // Capture browser-side failures for useful diagnostics.
        const pageErrors: string[] = [];

        page.on("pageerror", (error) => {
          pageErrors.push(error.message);
        });

        await waitForRealityReady(page);

        const beforeUnmount = await readRealityState(page);

        expect(beforeUnmount.ready).toBe(true);
        expect(beforeUnmount.surfaceMounted).toBe(true);

        // Ask the target application to unmount its React root.
        await page.evaluate((eventName) => {
          window.dispatchEvent(new Event(eventName));
        }, UNMOUNT_EVENT);

        await waitForRealityCleanup(page);

        const cleanupState = await page.evaluate(() => {
          const root = document.getElementById("root");

          return {
            rootChildCount: root?.children.length ?? -1,

            surfacePresent: Boolean(
              document.querySelector(
                '[data-reality-3d-surface="true"]',
              ),
            ),

            canvasPresent: Boolean(
              document.querySelector(
                'canvas[data-reality-3d-canvas="true"]',
              ),
            ),

            readyPresent: Boolean(
              document.querySelector(
                '[data-reality-3d-ready="true"]',
              ),
            ),

            contextValidPresent: Boolean(
              document.querySelector(
                '[data-reality-3d-context-valid="true"]',
              ),
            ),

            frameRenderedPresent: Boolean(
              document.querySelector(
                '[data-reality-3d-frame-rendered="true"]',
              ),
            ),

            sceneMountedPresent: Boolean(
              document.querySelector(
                '[data-mystic-living-reality-scene="mounted"]',
              ),
            ),

            contentMarkerPresent: Boolean(
              document.querySelector(
                '[data-reality-e2e-content="true"]',
              ),
            ),
          };
        });

        expect(cleanupState.rootChildCount).toBe(0);
        expect(cleanupState.surfacePresent).toBe(false);
        expect(cleanupState.canvasPresent).toBe(false);
        expect(cleanupState.readyPresent).toBe(false);
        expect(cleanupState.contextValidPresent).toBe(false);
        expect(cleanupState.frameRenderedPresent).toBe(false);
        expect(cleanupState.sceneMountedPresent).toBe(false);
        expect(cleanupState.contentMarkerPresent).toBe(false);

        expect(
          pageErrors,
          `Unexpected browser errors: ${pageErrors.join("; ")}`,
        ).toEqual([]);
      });
    },
    60_000,
  );
});
