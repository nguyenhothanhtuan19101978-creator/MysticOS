
import type {
    SecurityResponseExecutionRequest,
    SecurityResponseExecutionResult,
} from "./SecurityResponseExecutionContract";

export interface SecurityResponseExecutionBoundaryContract {
    execute(
        request: SecurityResponseExecutionRequest,
    ): Promise<SecurityResponseExecutionResult>;
}

export class SecurityResponseExecutionBoundary
    implements SecurityResponseExecutionBoundaryContract
{
    async execute(
        request: SecurityResponseExecutionRequest,
    ): Promise<SecurityResponseExecutionResult> {
        switch (request.action) {
            case "LOG_ONLY":
                return {
                    enforcementRequestId:
                        request.enforcementRequest.id,
                    action: request.action,
                    accepted: true,
                    status: "EXECUTED",
                    message:
                        "Security response recorded as log-only action.",
                };

            case "REQUEST_REVIEW":
                return {
                    enforcementRequestId:
                        request.enforcementRequest.id,
                    action: request.action,
                    accepted: true,
                    status: "EXECUTED",
                    message:
                        "Security response review request accepted.",
                };

            case "LIMIT_ACCESS":
            case "FREEZE_RESOURCE":
                return {
                    enforcementRequestId:
                        request.enforcementRequest.id,
                    action: request.action,
                    accepted: false,
                    status: "BLOCKED",
                    message:
                        "Security response requires an explicit protected runtime capability boundary.",
                };

            default:
                return {
                    enforcementRequestId:
                        request.enforcementRequest.id,
                    action: request.action,
                    accepted: false,
                    status: "BLOCKED",
                    message:
                        "Unsupported security response action.",
                };
        }
    }
}

export const securityResponseExecutionBoundary =
    new SecurityResponseExecutionBoundary();
