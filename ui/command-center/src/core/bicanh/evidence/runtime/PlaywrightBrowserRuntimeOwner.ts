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
}

export class PlaywrightBrowserRuntimeOwner {
  private browser: Browser | null = null;
  private currentPage: Page | null = null;

  private readonly options: PlaywrightBrowserRuntimeOwnerOptions;

  constructor(
    options: PlaywrightBrowserRuntimeOwnerOptions = {},
  ) {
    this.options = options;
  }

  async start(): Promise<void> {
    const startedAt = Date.now();

    if (this.browser) {
      return;
    }

    const targetUrl = this.options.targetUrl;

    if (!targetUrl) {
      throw new Error(
        "PLAYWRIGHT_TARGET_URL_NOT_DEFINED",
      );
    }

    const headless =
      this.options.headless ?? true;

    console.log(
      "=== PLAYWRIGHT RUNTIME: BEFORE LAUNCH ===",
      {
        targetUrl,
        headless,
        elapsedMs:
          Date.now() - startedAt,
      },
    );

    this.browser =
      await chromium.launch({
        args: [],
        headless,
      });

    console.log(
      "=== PLAYWRIGHT RUNTIME: LAUNCH COMPLETE ===",
      {
        elapsedMs:
          Date.now() - startedAt,
      },
    );

    try {
      const context =
        await Promise.race([
          this.browser.newContext(),

          new Promise<never>(
            (_, reject) => {
              setTimeout(
                () => {
                  reject(
                    new Error(
                      "PLAYWRIGHT_NEW_CONTEXT_TIMEOUT_AFTER_15000MS",
                    ),
                  );
                },
                15000,
              );
            },
          ),
        ]);

      console.log(
        "=== PLAYWRIGHT RUNTIME: CONTEXT COMPLETE ===",
        {
          elapsedMs:
            Date.now() - startedAt,
        },
      );

      this.currentPage =
        await Promise.race([
          context.newPage(),

          new Promise<never>(
            (_, reject) => {
              setTimeout(
                () => {
                  reject(
                    new Error(
                      "PLAYWRIGHT_CONTEXT_NEW_PAGE_TIMEOUT_AFTER_15000MS",
                    ),
                  );
                },
                15000,
              );
            },
          ),
        ]);

      console.log(
        "=== PLAYWRIGHT RUNTIME: PAGE COMPLETE ===",
        {
          elapsedMs:
            Date.now() - startedAt,
        },
      );

      const page =
        this.currentPage;

      page.on(
        "pageerror",
        (error: Error) => {
          console.error(
            "=== PLAYWRIGHT RUNTIME: PAGE ERROR ===",
            error,
          );
        },
      );

      page.on(
        "console",
        (message: ConsoleMessage) => {
          process.stderr.write(
            `=== PLAYWRIGHT RUNTIME: BROWSER CONSOLE === ${message.type()} ${message.text()}\n`,
          );
        },
      );

      page.on(
        "requestfailed",
        (request: Request) => {
          console.error(
            "=== PLAYWRIGHT RUNTIME: REQUEST FAILED ===",
            request.url(),
            request.failure()?.errorText,
          );
        },
      );
    } catch (error) {
      try {
        await this.browser.close();
      } catch {
        // Preserve the original startup error.
      }

      this.browser = null;
      this.currentPage = null;

      throw error;
    }

    console.log(
      "=== PLAYWRIGHT RUNTIME: BEFORE GOTO ===",
      {
        targetUrl,
        elapsedMs:
          Date.now() - startedAt,
      },
    );

    const page =
      this.currentPage;

    page.on(
      "request",
      (request: Request) => {
        console.log(
          "=== PLAYWRIGHT REQUEST ===",
          request.method(),
          request.url(),
        );
      },
    );

    page.on(
      "response",
      (response: Response) => {
        console.log(
          "=== PLAYWRIGHT RESPONSE ===",
          response.status(),
          response.url(),
        );
      },
    );

    await page.goto(
      targetUrl,
      {
        waitUntil: "commit",
        timeout: 10000,
      },
    );

    console.log(
      "=== PLAYWRIGHT RUNTIME: DOMCONTENTLOADED WAIT SKIPPED ===",
      {
        reason:
          "Navigation already completed at commit; runtime inspection reads document.readyState directly.",
        elapsedMs:
          Date.now() - startedAt,
      },
    );

    console.log(
      "=== PLAYWRIGHT RUNTIME: GOTO COMPLETE ===",
      {
        elapsedMs:
          Date.now() - startedAt,
      },
    );

    const diagnostic =
      await page.evaluate(`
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

    console.log(
      "=== PLAYWRIGHT RUNTIME: POST GOTO DOM ===",
      {
        diagnostic:
          JSON.stringify(
            diagnostic,
            null,
            2,
          ),

        elapsedMs:
          Date.now() - startedAt,
      },
    );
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
    console.log(
      "=== PLAYWRIGHT RUNTIME: STOP START ===",
      {
        browserPresent:
          Boolean(this.browser),

        pagePresent:
          Boolean(this.currentPage),
      },
    );

    const browser =
      this.browser;

    const page =
      this.currentPage;

    this.currentPage = null;
    this.browser = null;

    if (!browser) {
      console.log(
        "=== PLAYWRIGHT RUNTIME: STOP COMPLETE ===",
      );

      return;
    }

    console.log(
      "=== PLAYWRIGHT RUNTIME: PRE-CLOSE STATE ===",
      {
        contexts:
          browser.contexts().length,

        pages:
          browser.contexts().reduce(
            (count, context) =>
              count + context.pages().length,
            0,
          ),
      },
    );

    if (page) {
      console.log(
        "=== PLAYWRIGHT RUNTIME: PAGE PRESENT BEFORE CLOSE ===",
        {
          url:
            page.url(),
        },
      );

      try {
        await page.close({
          runBeforeUnload:
            false,
        });

        console.log(
          "=== PLAYWRIGHT RUNTIME: PAGE CLOSE COMPLETE ===",
        );
      } catch (error) {
        console.warn(
          "=== PLAYWRIGHT RUNTIME: PAGE CLOSE FAILED ===",
          error,
        );
      }
    }

    console.log(
      "=== PLAYWRIGHT RUNTIME: BEFORE BROWSER CLOSE ===",
    );

    try {
      await Promise.race([
        browser.close(),

        new Promise<never>(
          (_, reject) => {
            setTimeout(
              () => {
                reject(
                  new Error(
                    "PLAYWRIGHT_BROWSER_CLOSE_TIMEOUT_AFTER_5000MS",
                  ),
                );
              },
              5000,
            );
          },
        ),
      ]);

      console.log(
        "=== PLAYWRIGHT RUNTIME: AFTER BROWSER CLOSE ===",
      );
    } catch (error) {
      console.warn(
        "=== PLAYWRIGHT RUNTIME: BROWSER CLOSE FAILED ===",
        error,
      );
    }

    console.log(
      "=== PLAYWRIGHT RUNTIME: STOP COMPLETE ===",
    );
  }
}
