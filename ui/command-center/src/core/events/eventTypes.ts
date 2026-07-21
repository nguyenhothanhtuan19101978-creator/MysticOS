export type NodeStatus =
    | "ONLINE"
    | "BUSY"
    | "THINKING"
    | "LEARNING"
    | "ERROR";

export interface NodeStatusChangedEvent {
    type: "NODE_STATUS_CHANGED";

    nodeId: string;

    status: NodeStatus;
}

export type MysticEvent =
    | NodeStatusChangedEvent;