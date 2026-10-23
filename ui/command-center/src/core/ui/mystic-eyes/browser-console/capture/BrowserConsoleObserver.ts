
export class BrowserConsoleObserver {
  private errors: string[] = [];

  private warnings: string[] = [];

  private logs: string[] = [];

  start() {
    const originalError = console.error;
    const originalWarn = console.warn;
    const originalLog = console.log;

    console.error = (...args: Parameters<typeof console.error>) => {
      this.errors.push(args.join(" "));
      originalError(...args);
    };

    console.warn = (...args: Parameters<typeof console.warn>) => {
      this.warnings.push(args.join(" "));
      originalWarn(...args);
    };

    console.log = (...args: Parameters<typeof console.log>) => {
      this.logs.push(args.join(" "));
      originalLog(...args);
    };
  }

  capture() {
    return {
      errors: this.errors,
      warnings: this.warnings,
      logs: this.logs,
      timestamp: new Date().toISOString(),
    };
  }
}
