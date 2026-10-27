import {
  chromium,
  type Browser,
  type Page,
  type ConsoleMessage,
  type Request,
  type Response,
} from "playwright";

export interface PlaywrightBrowserRuntimeOwnerOptions {
  readonly targetUrl?: string;
  readonly headless?: boolean;
  /** Exact hostnames permitted for all browser network requests. */
  readonly allowedTargetHosts?: readonly string[];
}

export class PlaywrightBrowserRuntimeOwner {
  private browser: Browser | null = null;
  private currentPage: Page | null = null;

  private readonly options: PlaywrightBrowserRuntimeOwnerOptions;

  constructor(options: PlaywrightBrowserRuntimeOwnerOptions = {}) {
    this.options = options;
  }

  async start(): Promise<void> {
    const startedAt = Date.now();

    if (this.browser) {
      return;
    }

    const targetUrl = this.options.targetUrl;

    if (!targetUrl) {
      throw new Error("PLAYWRIGHT_TARGET_URL_NOT_DEFINED");
    }

    let target: URL;
    try {
      target = new URL(targetUrl);
    } catch {
      throw new Error("PLAYWRIGHT_TARGET_URL_INVALID");
    }
    if (
      !["http:", "https:"].includes(target.protocol) ||
      target.username ||
      target.password
    ) {
      throw new Error("PLAYWRIGHT_TARGET_URL_UNSAFE");
    }
    const configuredHosts = this.options.allowedTargetHosts;
    if (!configuredHosts || configuredHosts.length === 0) {
      throw new Error("PLAYWRIGHT_ALLOWED_TARGET_HOSTS_INVALID");
    }
    const allowedHosts = configuredHosts.map((host) =>
      host.trim().toLowerCase(),
    );
    if (
      !allowedHosts.length ||
      allowedHosts.some(
        (host) => !host || host.includes("/") || host.includes(":"),
      )
    ) {
      throw new Error("PLAYWRIGHT_ALLOWED_TARGET_HOSTS_INVALID");
    }
    if (!allowedHosts.includes(target.hostname.toLowerCase())) {
      throw new Error("PLAYWRIGHT_TARGET_HOST_NOT_ALLOWLISTED");
    }

    const headless = this.options.headless ?? true;

    // Do not log the full target URL: it can contain sensitive query parameters.
    console.log("=== PLAYWRIGHT RUNTIME: BEFORE LAUNCH ===", {
      targetHost: target.hostname,
      headless,
      elapsedMs: Date.now() - startedAt,
    });

    this.browser = await chromium.launch({
      args: [],
      headless,
    });

    console.log("=== PLAYWRIGHT RUNTIME: LAUNCH COMPLETE ===", {
      elapsedMs: Date.now() - startedAt,
    });

    try {
      const context = await Promise.race([
        this.browser.newContext({
          serviceWorkers: "block",
        }),

        new Promise<never>((_, reject) => {
          setTimeout(() => {
            reject(new Error("PLAYWRIGHT_NEW_CONTEXT_TIMEOUT_AFTER_15000MS"));
          }, 15000);
        }),
      ]);

      console.log("=== PLAYWRIGHT RUNTIME: CONTEXT COMPLETE ===", {
        elapsedMs: Date.now() - startedAt,
      });

      this.currentPage = await Promise.race([
        context.newPage(),

        new Promise<never>((_, reject) => {
          setTimeout(() => {
            reject(
              new Error("PLAYWRIGHT_CONTEXT_NEW_PAGE_TIMEOUT_AFTER_15000MS"),
            );
          }, 15000);
        }),
      ]);

      console.log("=== PLAYWRIGHT RUNTIME: PAGE COMPLETE ===", {
        elapsedMs: Date.now() - startedAt,
      });

      const page = this.currentPage;

      page.on("pageerror", () => {
        // Page error messages can include target URLs or application data.
        console.error("=== PLAYWRIGHT RUNTIME: PAGE ERROR ===");
      });

      page.on("console", (message: ConsoleMessage) => {
        // Console text can contain tokens or target-page secrets; log only type.
        process.stderr.write(
          `=== PLAYWRIGHT RUNTIME: BROWSER CONSOLE === ${message.type()}\n`,
        );
      });

      page.on("requestfailed", (request: Request) => {
        console.error(
          "=== PLAYWRIGHT RUNTIME: REQUEST FAILED ===",
          (() => {
            try {
              return new URL(request.url()).hostname;
            } catch {
              return "invalid-url";
            }
          })(),
          "request-failed",
        );
      });
      console.log("=== PLAYWRIGHT RUNTIME: BEFORE GOTO ===", {
        targetHost: target.hostname,
        elapsedMs: Date.now() - startedAt,
      });

      page.on("request", (request: Request) => {
        let host = "invalid-url";
        try {
          host = new URL(request.url()).hostname;
        } catch {
          /* fail-closed route below */
        }
        console.log("=== PLAYWRIGHT REQUEST ===", request.method(), host);
      });

      page.on("response", (response: Response) => {
        let host = "invalid-url";
        try {
          host = new URL(response.url()).hostname;
        } catch {
          /* ignore malformed diagnostic URL */
        }
        console.log("=== PLAYWRIGHT RESPONSE ===", response.status(), host);
      });

      await context.route("**/*", async (route) => {
        try {
          const requestUrl = new URL(route.request().url());
          const requestHost = requestUrl.hostname.toLowerCase();
          const isHttpRequest = ["http:", "https:"].includes(
            requestUrl.protocol,
          );
          const isApprovedHost = allowedHosts.includes(requestHost);
          const preservesTargetScheme =
            target.protocol !== "https:" || requestUrl.protocol === "https:";
          const isApprovedOrigin =
            requestHost === target.hostname.toLowerCase()
              ? requestUrl.origin === target.origin
              : requestUrl.port === "";

          if (
            !isHttpRequest ||
            !isApprovedHost ||
            !preservesTargetScheme ||
            !isApprovedOrigin
          ) {
            await route.abort("blockedbyclient");
            return;
          }
          await route.continue();
        } catch {
          await route.abort("blockedbyclient");
        }
      });

      await context.routeWebSocket("**/*", async (webSocketRoute) => {
        try {
          const requestUrl = new URL(webSocketRoute.url());
          const requestHost = requestUrl.hostname.toLowerCase();

          const isWebSocket = ["ws:", "wss:"].includes(requestUrl.protocol);
          const isApprovedHost = allowedHosts.includes(requestHost);

          const preservesTargetScheme =
            target.protocol !== "https:" || requestUrl.protocol === "wss:";

          const isApprovedOrigin =
            requestHost === target.hostname.toLowerCase()
              ? requestUrl.protocol ===
                  (target.protocol === "https:" ? "wss:" : "ws:") &&
                requestUrl.port === target.port
              : requestUrl.port === "";

          if (
            !isWebSocket ||
            !isApprovedHost ||
            !preservesTargetScheme ||
            !isApprovedOrigin
          ) {
            await webSocketRoute.close({
              code: 1008,
              reason: "Blocked by network policy",
            });
            return;
          }

          await webSocketRoute.connectToServer();
        } catch {
          await webSocketRoute.close({
            code: 1008,
            reason: "Blocked by network policy",
          });
        }
      });

      await page.goto(targetUrl, {
        waitUntil: "commit",
        timeout: 10000,
      });

      console.log("=== PLAYWRIGHT RUNTIME: DOMCONTENTLOADED WAIT SKIPPED ===", {
        reason:
          "Navigation already completed at commit; runtime inspection reads document.readyState directly.",
        elapsedMs: Date.now() - startedAt,
      });

      console.log("=== PLAYWRIGHT RUNTIME: GOTO COMPLETE ===", {
        elapsedMs: Date.now() - startedAt,
      });

      const diagnostic = await page.evaluate<{
        readyState: string;
        mainCount: number;
        scriptCount: number;
      }>(`
      (() => {
        return {
          readyState:
            document.readyState,

          url:
            window.location.href,

          body:
            document.body?.innerHTML ?? null,

          root:
            document.getElementById("root")?.innerHTML ??
            null,

          mainCount:
            document.querySelectorAll("main").length,

          scriptCount:
            document.scripts.length,
        };
      })()
    `);

      console.log("=== PLAYWRIGHT RUNTIME: POST GOTO DOM ===", {
        readyState: diagnostic.readyState,
        mainCount: diagnostic.mainCount,
        scriptCount: diagnostic.scriptCount,
        elapsedMs: Date.now() - startedAt,
      });
    } catch (error) {
      const browser = this.browser;

      this.currentPage = null;

      this.browser = null;

      if (browser) {
        try {
          await browser.close();
        } catch {
          // Cleanup error text may contain browser or target details.
          console.warn("=== PLAYWRIGHT RUNTIME: STARTUP CLEANUP FAILED ===");
        }
      }

      throw error;
    }
  }

  page(): Page {
    if (!this.currentPage) {
      throw new Error(
        "REAL_BROWSER_RUNTIME_NOT_STARTED: start() must be called before page().",
      );
    }

    return this.currentPage;
  }

  async stop(): Promise<void> {
    console.log("=== PLAYWRIGHT RUNTIME: STOP START ===", {
      browserPresent: Boolean(this.browser),
      pagePresent: Boolean(this.currentPage),
    });

    const browser = this.browser;
    const page = this.currentPage;

    this.currentPage = null;
    this.browser = null;

    if (!browser) {
      console.log("=== PLAYWRIGHT RUNTIME: STOP COMPLETE ===");

      return;
    }

    console.log("=== PLAYWRIGHT RUNTIME: PRE-CLOSE STATE ===", {
      contexts: browser.contexts().length,

      pages: browser
        .contexts()
        .reduce((count, context) => count + context.pages().length, 0),
    });

    if (page) {
      // Never log the full current URL: it may contain credentials or tokens.
      console.log("=== PLAYWRIGHT RUNTIME: PAGE PRESENT BEFORE CLOSE ===", {
        targetHost: (() => {
          try {
            return new URL(page.url()).hostname;
          } catch {
            return "invalid-url";
          }
        })(),
      });

      try {
        await page.close({
          runBeforeUnload: false,
        });

        console.log("=== PLAYWRIGHT RUNTIME: PAGE CLOSE COMPLETE ===");
      } catch {
        console.warn("=== PLAYWRIGHT RUNTIME: PAGE CLOSE FAILED ===");
      }
    }

    console.log("=== PLAYWRIGHT RUNTIME: BEFORE BROWSER CLOSE ===");

    try {
      await Promise.race([
        browser.close(),

        new Promise<never>((_, reject) => {
          setTimeout(() => {
            reject(new Error("PLAYWRIGHT_BROWSER_CLOSE_TIMEOUT_AFTER_5000MS"));
          }, 5000);
        }),
      ]);

      console.log("=== PLAYWRIGHT RUNTIME: AFTER BROWSER CLOSE ===");
    } catch {
      console.warn("=== PLAYWRIGHT RUNTIME: BROWSER CLOSE FAILED ===");
    }

    console.log("=== PLAYWRIGHT RUNTIME: STOP COMPLETE ===");
  }
}
