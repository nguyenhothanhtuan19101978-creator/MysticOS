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

    this.browser = await chromium.launch({
      headless: this.options.headless ?? true,
    });

    this.currentPage = await this.browser.newPage();

    if (this.options.targetUrl) {
      await this.currentPage.goto(this.options.targetUrl, {
        waitUntil: "domcontentloaded",
      });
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
    if (this.browser) {
      await this.browser.close();
    }

    this.currentPage = null;
    this.browser = null;
  }
}
