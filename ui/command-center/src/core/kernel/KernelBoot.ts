import { Kernel } from "./Kernel";
import { registry } from "../registry";
import { eventBus } from "../events";
export const kernel = new Kernel();

export async function bootKernel() {
  await kernel.boot();

  registry.register({
    id: "kernel",
    version: "0.1.0",
  });
  eventBus.subscribe("kernel.online", (event) => {
  console.log("EVENT RECEIVED:", event);
  });
  eventBus.publish("kernel.online", {
  version: "0.1.0",
  });
  console.log("=================================");
  console.log("MysticOS Kernel ONLINE");
  console.log("=================================");
}