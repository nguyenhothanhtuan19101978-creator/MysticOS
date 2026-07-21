import { Kernel } from "./Kernel";
import { registry } from "../registry";
import { eventBus } from "../events";
import { messageBus } from "../communication";
import { commandBus } from "../communication";
import {
    workflowRegistry,
    workflowEngine,
} from "../workflow";
export const kernel = new Kernel();

export async function bootKernel() {
  await kernel.boot();
messageBus.register(
  "runtime",
  (payload) => {
    console.log(
      "Runtime Message:",
      payload
    );
  }
);
commandBus.register(
  "system.start",
  () => {
    console.log("System startup executed.");
  }
);

commandBus.execute({
  name: "system.start",
});
messageBus.send({
  target: "runtime",
  type: "refresh",
  payload: {
    source: "kernel",
  },
});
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
workflowRegistry.register({
    id: "startup",

    name: "MysticOS Startup",

    steps: [
        {
            id: "runtime",
            execute() {
                console.log("Runtime OK");
            },
        },
        {
            id: "registry",
            execute() {
                console.log("Registry OK");
            },
        },
        {
            id: "dashboard",
            execute() {
                console.log("Dashboard Ready");
            },
        },
    ],
});

await workflowEngine.execute("startup");