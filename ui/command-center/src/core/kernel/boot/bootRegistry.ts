import { registry } from "../../registry";
import { graphRegistry } from "../../graph";

export async function bootRegistry() {

    registry.register({
        id: "kernel",
        version: "0.3.0",
    });

    graphRegistry.registerNode({
        id: "kernel",
        label: "Kernel",
        type: "core",
        status: "ONLINE",
    });

    graphRegistry.registerNode({
        id: "runtime",
        label: "Runtime",
        type: "core",
        status: "ONLINE",
    });

    graphRegistry.registerEdge({
        id: "kernel-runtime",
        source: "kernel",
        target: "runtime",
    });

    console.log("Registry ONLINE");
}