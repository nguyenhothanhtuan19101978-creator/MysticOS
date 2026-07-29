import {
    RuntimeMonitor
}
from "./RuntimeMonitor";


export {
    RuntimeMonitor
};


export type {
    RuntimeSnapshot
}
from "./RuntimeSnapshot";
export {
    KernelMonitor
}
from "./KernelMonitor";
export {
    WorldMonitor
}
from "./WorldMonitor";


export {
    AgentMonitor
}
from "./AgentMonitor";

export {
    RuntimeEventCollector
}
from "./RuntimeEventCollector";

export {
    RuntimeEventStore
}
from "./RuntimeEventStore";

export type {
    RuntimeEvent
}
from "./RuntimeEvent";


const monitor =
    new RuntimeMonitor();


console.log(
    "🌍 Worlds:",
    monitor.getWorldStatus()
);


console.log(
    "🤖 Agents:",
    monitor.getAgentStatus()
);

export {
    RuntimeIntelligenceBridge,
    runtimeIntelligenceBridge
}
from "./RuntimeIntelligenceBridge";



export {
    RuntimeEventDispatcher,
    createRuntimeEventDispatcher
}
from "./RuntimeEventDispatcher";

