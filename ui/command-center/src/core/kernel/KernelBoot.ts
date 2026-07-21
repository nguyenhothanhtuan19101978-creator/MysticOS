import { Kernel } from "./Kernel";
import { registry } from "../registry";

export const kernel = new Kernel();

export async function bootKernel() {
  await kernel.boot();

  registry.register({
    id: "kernel",
    version: "0.1.0",
  });

  console.log("=================================");
  console.log("MysticOS Kernel ONLINE");
  console.log("=================================");
}