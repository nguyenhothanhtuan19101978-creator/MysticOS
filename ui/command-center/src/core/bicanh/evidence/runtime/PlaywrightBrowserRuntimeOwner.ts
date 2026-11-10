
import {
  chromium,
  type Browser,
  type BrowserContext,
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
  /** Identifies the browser role in E2E diagnostics without exposing page data. */
  readonly diagnosticLabel?: string;
}

const CONTEXT_TIMEOUT_MS = 15000;
const PAGE_CREATE_TIMEOUT_MS = 15000;
const PAGE_CLOSE_TIMEOUT_MS = 1000;
const CONTEXT_CLOSE_TIMEOUT_MS = 5000;
const BROWSER_CLOSE_TIMEOUT_MS = 15000;
const MAX_DIAGNOSTIC_MESSAGE_LENGTH = 2000;
const MAX_DIAGNOSTIC_STACK_LENGTH = 6000;

export class PlaywrightBrowserRuntimeOwner {
  private browser: Browser | null = null;
  private currentContext: BrowserContext | null = null;
  private currentPage: Page | null = null;

  private startupPromise: Promise<void> | null = null;
  private stopPromise: Promise<void> | null = null;

  /**
   * Tracks the underlying browser.close() operation independently
   * from any caller's bounded wait.
   */
  private browserClosePromise: Promise<void> | null = null;
  private contextClosePromise: Promise<void> | null = null;

  private stopRequested = false;

  private readonly options: PlaywrightBrowserRuntimeOwnerOptions;
  private readonly diagnosticLabel: string;

  constructor(options: PlaywrightBrowserRuntimeOwnerOptions = {}) {
    this.options = options;
    this.diagnosticLabel = options.diagnosticLabel ?? "unlabelled-browser";
  }

  /**
   * Runs an operation with a bounded wait.
   *
   * The underlying operation is not cancelled when the timeout expires.
   */
  private async withTimeout<T>(
    operation: Promise<T>,
    timeoutMs: number,
    errorMessage: string,
  ): Promise<T> {
    let timeout: ReturnType<typeof setTimeout> | undefined;

    try {
      return await Promise.race([
        operation,
        new Promise<never>((_, reject) => {
          timeout = setTimeout(() => {
            reject(new Error(errorMessage));
          }, timeoutMs);
        }),
      ]);
    } finally {
      if (timeout !== undefined) {
        clearTimeout(timeout);
      }
    }
  }

  /**
   * Redacts common credential patterns and URL values before diagnostic
   * messages are written to logs.
   *
   * This is risk reduction, not a guarantee that arbitrary application
   * secrets can never appear in an error message.
   */
  private getSafeDiagnosticText(value: string): string {
    return value
      .replace(
        /(?:https?|wss?):\/\/[^\s"'`]+/gi,
        "[URL REDACTED]",
      )
      .replace(
        /\b(token|authorization|password|secret|api[_-]?key|cookie)\b\s*[:=]\s*[^\s,;]+/gi,
        "$1=[REDACTED]",
      )
      .slice(0, MAX_DIAGNOSTIC_MESSAGE_LENGTH);
  }

  /**
   * Returns a diagnostic location without query parameters or fragments.
   */
  private getSafeDiagnosticLocation(locationUrl: string): {
    host: string;
    pathname: string;
  } {
    try {
      const url = new URL(locationUrl);

      return {
        host: url.hostname,
        pathname: url.pathname,
      };
    } catch {
      return {
        host: "unknown",
        pathname: "unknown",
      };
    }
  }

  /**
   * Returns a diagnostic URL without query parameters or fragments.
   * This avoids logging credentials or application data embedded in URLs.
   */
  private getSafeRequestDetails(request: Request): {
    host: string;
    pathname: string;
    resourceType: string;
  } {
    try {
      const url = new URL(request.url());

      return {
        host: url.hostname,
        pathname: url.pathname,
        resourceType: request.resourceType(),
      };
    } catch {
      return {
        host: "invalid-url",
        pathname: "invalid-path",
        resourceType: request.resourceType(),
      };
    }
  }

  /**
   * Closes the owned BrowserContext before browser shutdown so Playwright can
   * flush context-scoped artifacts and terminate pages/workers gracefully.
   * All callers share the underlying close operation; a bounded caller wait
   * does not cancel it or discard ownership.
   */
  private async closeOwnedContext(context: BrowserContext): Promise<void> {
    let closing = this.contextClosePromise;

    if (!closing) {
      const closeStartedAt = Date.now();
      console.log("=== PLAYWRIGHT CONTEXT CLOSE OPERATION START ===", {
        diagnosticLabel: this.diagnosticLabel,
      });

      const closeOperation = Promise.resolve()
        .then(() => context.close())
        .then(() => {
          console.log("=== PLAYWRIGHT CONTEXT CLOSE OPERATION COMPLETE ===", {
            diagnosticLabel: this.diagnosticLabel,
            elapsedMs: Date.now() - closeStartedAt,
          });
          if (this.currentContext === context) this.currentContext = null;
        })
        .catch((error: unknown) => {
          console.error("=== PLAYWRIGHT CONTEXT CLOSE OPERATION REJECTED ===", {
            diagnosticLabel: this.diagnosticLabel,
            elapsedMs: Date.now() - closeStartedAt,
            message: error instanceof Error ? error.message : String(error),
          });
          throw error;
        });

      const trackedCloseOperation = closeOperation.finally(() => {
        if (this.contextClosePromise === trackedCloseOperation) {
          this.contextClosePromise = null;
        }
      });
      this.contextClosePromise = trackedCloseOperation;
      closing = trackedCloseOperation;
    }

    await this.withTimeout(
      closing,
      CONTEXT_CLOSE_TIMEOUT_MS,
      "PLAYWRIGHT_CONTEXT_CLOSE_TIMEOUT_AFTER_5000MS",
    );
  }

  /**
   * Closes the owned browser.
   *
   * All callers share the same underlying browser.close() operation,
   * including callers arriving after an earlier caller timed out.
   *
   * A caller timeout does not cancel or discard the close operation.
   * Browser ownership is cleared only after the underlying operation
   * succeeds. If it fails, a later cleanup can retry.
   */
  private async closeOwnedBrowser(browser: Browser): Promise<void> {
    let closing = this.browserClosePromise;

    if (!closing) {
      const closeStartedAt = Date.now();

      console.log(
        "=== PLAYWRIGHT BROWSER CLOSE OPERATION START ===",
      );

      const closeOperation = Promise.resolve()
        .then(() => browser.close())
        .then(() => {
          console.log(
            "=== PLAYWRIGHT BROWSER CLOSE OPERATION COMPLETE ===",
            {
              elapsedMs: Date.now() - closeStartedAt,
            },
          );

          if (this.browser === browser) {
            this.browser = null;
            this.currentContext = null;
          }
        })
        .catch((error: unknown) => {
          console.error(
            "=== PLAYWRIGHT BROWSER CLOSE OPERATION REJECTED ===",
            {
              elapsedMs: Date.now() - closeStartedAt,
              message:
                error instanceof Error
                  ? error.message
                  : String(error),
            },
          );

          throw error;
        });

      const trackedCloseOperation = closeOperation.finally(() => {
        if (this.browserClosePromise === trackedCloseOperation) {
          this.browserClosePromise = null;
        }
      });

      this.browserClosePromise = trackedCloseOperation;
      closing = trackedCloseOperation;
    }

    await this.withTimeout(
      closing,
      BROWSER_CLOSE_TIMEOUT_MS,
      "PLAYWRIGHT_BROWSER_CLOSE_TIMEOUT_AFTER_15000MS",
    );
  }

  async start(): Promise<void> {
    // Concurrent callers share the same startup operation.
    if (this.startupPromise) {
      return this.startupPromise;
    }

    // A stop operation must finish before another startup can begin.
    const stopping = this.stopPromise;

    if (stopping) {
      await stopping;
    }

    // Recheck after waiting: another caller may have started meanwhile.
    if (this.startupPromise) {
      return this.startupPromise;
    }

    if (this.browser && this.currentPage) {
      return;
    }

    // A browser without a page means cleanup is incomplete.
    // Require an explicit successful stop/retry before starting again.
    if (this.browser && !this.currentPage) {
      throw new Error("PLAYWRIGHT_BROWSER_CLEANUP_PENDING");
    }

    this.stopRequested = false;

    // Defer execution so startupPromise is assigned before startup begins.
    const startup = Promise.resolve().then(() => this.startInternal());
    this.startupPromise = startup;

    try {
      await startup;
    } finally {
      if (this.startupPromise === startup) {
        this.startupPromise = null;
      }
    }
  }

  private async startInternal(): Promise<void> {
    const startedAt = Date.now();

    if (this.stopRequested) {
      throw new Error("PLAYWRIGHT_START_CANCELLED");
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
      diagnosticLabel: this.diagnosticLabel,
      targetHost: target.hostname,
      headless,
      elapsedMs: Date.now() - startedAt,
    });

    if (this.stopRequested) {
      throw new Error("PLAYWRIGHT_START_CANCELLED");
    }

    try {
      const launchedBrowser = await chromium.launch({
        args: [],
        headless,
      });

      this.browser = launchedBrowser;

      if (this.stopRequested) {
        throw new Error("PLAYWRIGHT_START_CANCELLED");
      }

      console.log("=== PLAYWRIGHT RUNTIME: LAUNCH COMPLETE ===", {
        elapsedMs: Date.now() - startedAt,
      });

      const context = await this.withTimeout(
        launchedBrowser.newContext({
          serviceWorkers: "block",
        }),
        CONTEXT_TIMEOUT_MS,
        "PLAYWRIGHT_NEW_CONTEXT_TIMEOUT_AFTER_15000MS",
      );
      this.currentContext = context;

      if (this.stopRequested) {
        throw new Error("PLAYWRIGHT_START_CANCELLED");
      }

      console.log("=== PLAYWRIGHT RUNTIME: CONTEXT COMPLETE ===", {
        elapsedMs: Date.now() - startedAt,
      });

      this.currentPage = await this.withTimeout(
        context.newPage(),
        PAGE_CREATE_TIMEOUT_MS,
        "PLAYWRIGHT_CONTEXT_NEW_PAGE_TIMEOUT_AFTER_15000MS",
      );

      if (this.stopRequested) {
        throw new Error("PLAYWRIGHT_START_CANCELLED");
      }

      console.log("=== PLAYWRIGHT RUNTIME: PAGE COMPLETE ===", {
        elapsedMs: Date.now() - startedAt,
      });

      const page = this.currentPage;

      page.on("pageerror", (error: Error) => {
        console.error(
          "=== PLAYWRIGHT PAGE ERROR DETAIL ===",
          {
            diagnosticLabel: this.diagnosticLabel,
            name: error.name,
            message: this.getSafeDiagnosticText(error.message),
            stack: error.stack
              ? this.getSafeDiagnosticText(
                  error.stack.slice(0, MAX_DIAGNOSTIC_STACK_LENGTH),
                )
              : undefined,
          },
        );
      });

      page.on("console", (message: ConsoleMessage) => {
        const type = message.type();

        if (type !== "warning" && type !== "error") {
          return;
        }

        const location = this.getSafeDiagnosticLocation(
          message.location().url,
        );

        console.error(
          "=== PLAYWRIGHT BROWSER CONSOLE DETAIL ===",
          {
            diagnosticLabel: this.diagnosticLabel,
            type,
            location,
            text: this.getSafeDiagnosticText(message.text()),
          },
        );
      });

      page.on("requestfailed", (request: Request) => {
        const details = this.getSafeRequestDetails(request);

        console.error(
          "=== PLAYWRIGHT REQUEST FAILURE DETAIL ===",
          {
            diagnosticLabel: this.diagnosticLabel,
            method: request.method(),
            ...details,
            errorText: request.failure()?.errorText ?? "unknown",
          },
        );
      });

      page.on("request", (request: Request) => {
        console.log(
          "=== PLAYWRIGHT REQUEST DETAIL ===",
          {
            diagnosticLabel: this.diagnosticLabel,
            method: request.method(),
            ...this.getSafeRequestDetails(request),
          },
        );
      });

      page.on("response", (response: Response) => {
        const request = response.request();
        const details = this.getSafeRequestDetails(request);

        console.log(
          "=== PLAYWRIGHT RESPONSE DETAIL ===",
          {
            diagnosticLabel: this.diagnosticLabel,
            status: response.status(),
            method: request.method(),
            ...details,
          },
        );
      });

      console.log("=== PLAYWRIGHT RUNTIME: BEFORE GOTO ===", {
        diagnosticLabel: this.diagnosticLabel,
        targetHost: target.hostname,
        elapsedMs: Date.now() - startedAt,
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

      if (this.stopRequested) {
        throw new Error("PLAYWRIGHT_START_CANCELLED");
      }

      console.log("=== PLAYWRIGHT RUNTIME: DOMCONTENTLOADED WAIT SKIPPED ===", {
        reason:
          "Navigation already completed at commit; runtime inspection reads document.readyState directly.",
        elapsedMs: Date.now() - startedAt,
      });

      console.log("=== PLAYWRIGHT RUNTIME: GOTO COMPLETE ===", {
        diagnosticLabel: this.diagnosticLabel,
        elapsedMs: Date.now() - startedAt,
      });

      const diagnostic = await page.evaluate<{
        readyState: string;
        mainCount: number;
        scriptCount: number;
        bodyTextLength: number;
        rootChildCount: number;
        canvasCount: number;
      }>(`
        (() => {
          return {
            readyState: document.readyState,
            mainCount: document.querySelectorAll("main").length,
            scriptCount: document.scripts.length,
            bodyTextLength: document.body?.innerText?.length ?? 0,
            rootChildCount:
              document.getElementById("root")?.childElementCount ?? 0,
            canvasCount: document.querySelectorAll("canvas").length,
          };
        })()
      `);

      if (this.stopRequested) {
        throw new Error("PLAYWRIGHT_START_CANCELLED");
      }

      console.log("=== PLAYWRIGHT RUNTIME: POST GOTO DOM ===", {
        diagnosticLabel: this.diagnosticLabel,
        ...diagnostic,
        elapsedMs: Date.now() - startedAt,
      });
    } catch (error) {
      const browser = this.browser;
      const context = this.currentContext;

      this.currentPage = null;

      if (context) {
        try {
          await this.closeOwnedContext(context);
        } catch {
          console.warn(
            "=== PLAYWRIGHT RUNTIME: STARTUP CONTEXT CLEANUP FAILED ===",
          );
        }
      }

      // Do not clear browser ownership before close succeeds.
      // If cleanup fails, stop() can retry using the retained reference.
      if (browser) {
        try {
          await this.closeOwnedBrowser(browser);
        } catch {
          console.warn(
            "=== PLAYWRIGHT RUNTIME: STARTUP CLEANUP FAILED ===",
          );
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
    this.stopRequested = true;

    // Concurrent stop callers share the same cleanup operation.
    if (this.stopPromise) {
      return this.stopPromise;
    }

    const stopping = this.stopInternal();
    this.stopPromise = stopping;

    try {
      await stopping;
    } finally {
      if (this.stopPromise === stopping) {
        this.stopPromise = null;
      }
    }
  }

  private async stopInternal(): Promise<void> {
    // Wait for startup to observe cancellation and finish its own cleanup.
    const startup = this.startupPromise;

    if (startup) {
      try {
        await startup;
      } catch {
        // Startup cancellation/failure is handled by startInternal().
      }
    }

    console.log("=== PLAYWRIGHT RUNTIME: STOP START ===", {
      browserPresent: Boolean(this.browser),
      pagePresent: Boolean(this.currentPage),
    });

    const browser = this.browser;
    const context = this.currentContext;
    const page = this.currentPage;

    // Invalidate page access immediately, but retain browser/context ownership.
    this.currentPage = null;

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
        await this.withTimeout(
          page.close({
            runBeforeUnload: false,
          }),
          PAGE_CLOSE_TIMEOUT_MS,
          "PLAYWRIGHT_PAGE_CLOSE_TIMEOUT_AFTER_1000MS",
        );

        console.log("=== PLAYWRIGHT RUNTIME: PAGE CLOSE COMPLETE ===");
      } catch {
        // Browser close is still attempted after page cleanup failure.
        console.warn(
          "=== PLAYWRIGHT RUNTIME: PAGE CLOSE FAILED OR TIMED OUT ===",
        );
      }
    }

    if (context) {
      console.log("=== PLAYWRIGHT RUNTIME: BEFORE CONTEXT CLOSE ===", {
        diagnosticLabel: this.diagnosticLabel,
        pages: context.pages().length,
      });
      try {
        await this.closeOwnedContext(context);
      } catch (error) {
        // Browser close remains the final cleanup boundary if context close
        // fails or exceeds its bounded wait.
        console.warn("=== PLAYWRIGHT RUNTIME: CONTEXT CLOSE FAILED OR TIMED OUT ===", {
          diagnosticLabel: this.diagnosticLabel,
          message: error instanceof Error ? error.message : String(error),
        });
      }
    }

    console.log("=== PLAYWRIGHT RUNTIME: BEFORE BROWSER CLOSE ===");

    try {
      await this.closeOwnedBrowser(browser);

      console.log("=== PLAYWRIGHT RUNTIME: AFTER BROWSER CLOSE ===");
    } catch (error) {
      // Keep this.browser intact so a later stop() can retry.
      console.warn("=== PLAYWRIGHT RUNTIME: BROWSER CLOSE FAILED ===");
      throw error;
    }

    console.log("=== PLAYWRIGHT RUNTIME: STOP COMPLETE ===");
  }
}
