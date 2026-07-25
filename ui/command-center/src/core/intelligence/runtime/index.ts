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