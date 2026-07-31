import { kernel } from "../kernel";
import type { RuntimeStatus } from "./RuntimeStatus";

class Runtime {
  getStatus(): RuntimeStatus {
    return {
      kernel: kernel.isOnline() ? "ONLINE" : "OFFLINE",

      registry: "OFFLINE",

      events: "OFFLINE",

      messageBus: "OFFLINE",

      memory: "OFFLINE",

      version: "0.1.0",

      uptime: kernel.getUptime(),
    };
  }
}

export const runtime = new Runtime();
