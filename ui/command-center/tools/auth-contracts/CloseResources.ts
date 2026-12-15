export class CloseResources {
  private readonly closers: Array<() => void> = [];
  private closed = false;

  add(close: () => void): void {
    if (this.closed) {
      throw new Error("Resources have already been closed");
    }
    this.closers.push(close);
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;

    const errors: unknown[] = [];
    for (const close of this.closers.splice(0).reverse()) {
      try {
        close();
      } catch (error) {
        errors.push(error);
      }
    }

    if (errors.length > 0) {
      throw new AggregateError(errors, "One or more resources failed to close");
    }
  }
}
