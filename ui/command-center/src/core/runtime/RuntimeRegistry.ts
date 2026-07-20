export class RuntimeRegistry {

  private modules: RuntimeModule[] = [];

  register(module: RuntimeModule) {
    this.modules.push(module);
  }

  getModules() {
    return this.modules;
  }
}