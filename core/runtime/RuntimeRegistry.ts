import type { RuntimeModule } from "./RuntimeModule";

export class RuntimeRegistry {
  private modules: RuntimeModule[] = [];

  register(module: RuntimeModule) {
    this.modules.push(module);
  }

  getModules(): RuntimeModule[] {
    return this.modules;
  }

  async initializeAll() {
    for (const module of this.modules) {
      await module.initialize();
    }
  }
}