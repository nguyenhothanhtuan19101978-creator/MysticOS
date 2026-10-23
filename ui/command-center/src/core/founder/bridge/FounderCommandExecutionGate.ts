import type { FounderCommand }
from "../authority/FounderCommand";

import type { FounderIdentity }
from "../authority/FounderIdentity";

import type { FounderPermission }
from "../authority/FounderPermission";

import { FounderCommandAuthorization }
from "../authority/FounderCommandAuthorization";


export interface ExecutionGateResult {

    allowed: boolean;

    reason: string;
}


export class FounderCommandExecutionGate {


    static check(
        command: FounderCommand,
        founder: FounderIdentity,
        permission: FounderPermission
    ): ExecutionGateResult {


        const result =
            FounderCommandAuthorization.authorize(
                command,
                founder,
                permission
            );


        return {

            allowed: result.approved,

            reason: result.reason
        };
    }
}
