import { Kernel } from "./Kernel";
import {
  bootRegistry,
  bootGraph,
  bootEvents,
  bootCommunication,
  bootWorkflow,
  bootPlugins,
  bootAgents,
  bootScheduler,
  bootDecision,
  bootPlanning,
} from "./boot";

export const kernel = new Kernel();

export async function bootKernel() {
  console.log("=================================");
  console.log("MysticOS Enterprise Boot");
  console.log("=================================");

  await kernel.boot();

  await bootRegistry();
  await bootGraph();
  await bootEvents();
  await bootCommunication();
  await bootWorkflow();
  await bootPlugins();
  await bootAgents();
  await bootScheduler();
  await bootDecision();
  await bootPlanning();

  console.log("=================================");
  console.log("MysticOS Enterprise ONLINE");
  console.log("=================================");
}