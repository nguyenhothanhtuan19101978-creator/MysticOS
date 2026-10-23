import type {
    RuntimeEnforcementRequest,
} from "./RuntimeEnforcementTypes";

import type {
    SecurityResponseAction,
} from "./SecurityResponseTypes";

export interface SecurityResponseExecutionRequest {

    enforcementRequest:
        RuntimeEnforcementRequest;

    action:
        SecurityResponseAction;

}

export interface SecurityResponseExecutionResult {

    enforcementRequestId:
        string;

    action:
        SecurityResponseAction;

    accepted:
        boolean;

    status:
        "EXECUTED"
        | "BLOCKED"
        | "PENDING";

    message:
        string;

}