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

    await fetch(
      targetUrl,
      {
        signal:
          AbortSignal.timeout(5000),
      },
    );

    this.browser =
      await chromium.launch({
        headless:
          this.options.headless ?? true,
      });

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

    await this.currentPage.goto(
      targetUrl,
      {
        waitUntil: "commit",
        timeout: 3000,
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
    if (this.browser) {
      await this.browser.close();
    }

    this.currentPage = null;
    this.browser = null;
  }
}
