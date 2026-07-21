import { RuntimeRegistry } from "./RuntimeRegistry";

export class Runtime {
  private registry = new RuntimeRegistry();

  async start() {
    console.log("MysticOS Runtime starting...");
    await this.registry.initializeAll();
    console.log("MysticOS Runtime ready.");
  }

  getRegistry() {
    return this.registry;
  }
}