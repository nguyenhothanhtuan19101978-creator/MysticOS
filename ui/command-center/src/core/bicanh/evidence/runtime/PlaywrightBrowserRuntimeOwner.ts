import {
  chromium,
  type Browser,
  type Page,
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
    if (this.browser) {
      return;
    }

    const targetUrl =
      this.options.targetUrl;

    if (!targetUrl) {
      throw new Error(
        "PLAYWRIGHT_TARGET_URL_NOT_DEFINED",
      );
    }

    console.log(
      "=== PLAYWRIGHT RUNTIME: BEFORE LAUNCH ===",
      {
        targetUrl,
        headless:
          this.options.headless ?? true,
      },
    );

    this.browser =
      await chromium.launch({
        headless:
          this.options.headless ?? true,
      });

    console.log(
      "=== PLAYWRIGHT RUNTIME: LAUNCH COMPLETE ===",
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
      );

      this.currentPage.on(
        "pageerror",
        (error) => {
          console.error(
            "=== PLAYWRIGHT RUNTIME: PAGE ERROR ===",
            error,
          );
        },
      );

      this.currentPage.on(
        "console",
        (message) => {
          console.log(
            "=== PLAYWRIGHT RUNTIME: BROWSER CONSOLE ===",
            message.type(),
            message.text(),
          );
        },
      );

      this.currentPage.on(
        "requestfailed",
        (request) => {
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
      },
    );

    await this.currentPage.goto(
  targetUrl,
  {
    waitUntil:
      "commit",
    timeout:
      10000,
  },
);

try {
  await this.currentPage.waitForLoadState(
    "domcontentloaded",
    {
      timeout:
        5000,
    },
  );
} catch (error) {
  console.warn(
    "=== PLAYWRIGHT RUNTIME: DOMCONTENTLOADED WAIT TIMEOUT ===",
    error,
  );
}

    console.log(
      "=== PLAYWRIGHT RUNTIME: GOTO COMPLETE ===",
    );

    const diagnostic =
      await this.currentPage.evaluate(`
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
      JSON.stringify(
        diagnostic,
        null,
        2,
      ),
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
    if (this.browser) {
      await this.browser.close();
    }

    this.currentPage = null;
    this.browser = null;
  }
}
