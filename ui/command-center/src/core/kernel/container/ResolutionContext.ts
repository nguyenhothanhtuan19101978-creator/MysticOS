/**
 * MysticOS Kernel
 * Dependency Resolution Context
 *
 * Responsibility:
 * - Track current resolution chain
 * - Prevent circular resolution
 * - Provide diagnostics
 */

export class ResolutionContext {
  private readonly stack: string[] = [];

  push(token: string): void {
    this.stack.push(token);
  }

  pop(): void {
    this.stack.pop();
  }

  contains(token: string): boolean {
    return this.stack.includes(token);
  }

  getChain(): string[] {
    return [...this.stack];
  }

  get depth(): number {
    return this.stack.length;
  }

  clear(): void {
    this.stack.length = 0;
  }

  assertNoCycle(token: string): void {
    if (this.contains(token)) {
      const chain = [
        ...this.stack,
        token,
      ].join(" → ");

      throw new Error(
        `Circular dependency detected: ${chain}`
      );
    }
  }
}