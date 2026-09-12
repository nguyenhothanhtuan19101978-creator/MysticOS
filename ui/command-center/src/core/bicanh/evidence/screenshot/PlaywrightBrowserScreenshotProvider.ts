import { chromium, type Browser, type Page } from "playwright";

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
}

export class PlaywrightBrowserScreenshotProvider {
  private browser: Browser | null = null;

  private readonly options: PlaywrightBrowserScreenshotOptions;

  constructor(
    options: PlaywrightBrowserScreenshotOptions = {},
  ) {
    this.options = options;
  }

  async connect(): Promise<void> {
    const endpoint =
      this.options.cdpEndpoint ?? "http://127.0.0.1:9222";

    this.browser = await chromium.connectOverCDP(endpoint);
  }

  async capture(): Promise<RealBrowserScreenshot> {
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
    const page: Page | undefined = pages[pageIndex];

    if (!page) {
      throw new Error(
        `REAL_BROWSER_PAGE_NOT_FOUND: index=${pageIndex}`,
      );
    }

    if (this.options.targetUrl) {
      await page.goto(this.options.targetUrl, {
        waitUntil: "domcontentloaded",
      });
    }

    const buffer = await page.screenshot({
      type: "png",
      fullPage: false,
    });

    const viewport = page.viewportSize();

    const dimensions =
      viewport ??
      await page.evaluate(() => ({
        width: window.innerWidth,
        height: window.innerHeight,
      }));

    return {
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
  }

  async disconnect(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}
