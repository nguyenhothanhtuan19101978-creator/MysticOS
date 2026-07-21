export type LiveNodeStatus =
    | "ONLINE"
    | "BUSY"
    | "THINKING"
    | "LEARNING"
    | "ERROR";

export interface LiveNodeStatusChangedEvent {

    type: "NODE_STATUS_CHANGED";

    nodeId: string;

    status: LiveNodeStatus;

}

export type LiveEvent =
    | LiveNodeStatusChangedEvent;