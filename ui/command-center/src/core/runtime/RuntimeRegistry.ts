import type { RuntimeModule } from "./RuntimeModule";

export class RuntimeRegistry {
  private modules: RuntimeModule[] = [];

  register(module: RuntimeModule) {
    this.modules.push(module);
  }

  getModules(): RuntimeModule[] {
    return this.modules;
  }
}