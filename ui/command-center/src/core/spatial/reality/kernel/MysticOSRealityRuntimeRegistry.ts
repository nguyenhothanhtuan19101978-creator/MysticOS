export class MysticOSRealityRuntimeRegistry {
  private modules = new Map<string, unknown>();

  register(name: string, runtime: unknown): void {
    this.modules.set(name, runtime);
  }

  resolve(name: string): unknown {
    return this.modules.get(name);
  }
}