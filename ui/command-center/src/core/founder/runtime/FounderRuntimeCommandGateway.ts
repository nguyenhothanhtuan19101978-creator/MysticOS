import type { FounderCommand }
from "../authority/FounderCommand";

import type { FounderIdentity }
from "../authority/FounderIdentity";

import type { FounderPermission }
from "../authority/FounderPermission";

import { FounderCommandExecutionGate }
from "../bridge/FounderCommandExecutionGate";

import { FounderRuntimeCommandAdapter }
from "./FounderRuntimeCommandAdapter";

import { FounderRuntimeCommandContractFactory }
from "./FounderRuntimeCommandContract";

import { FounderRuntimeCommandDispatcher }
from "./FounderRuntimeCommandDispatcher";


export interface FounderGatewayResult {

    success: boolean;

    commandId: string;

    reason: string;
}


export class FounderRuntimeCommandGateway {


    static execute(
        command: FounderCommand,
        founder: FounderIdentity,
        permission: FounderPermission
    ): FounderGatewayResult {


        const authorization =
            FounderCommandExecutionGate.check(
                command,
                founder,
                permission
            );


        if (!authorization.allowed) {

            return {

                success: false,

                commandId:
                    command.id,

                reason:
                    authorization.reason
            };
        }


        const runtimeCommand =
            FounderRuntimeCommandAdapter.adapt(
                command
            );


        const contract =
            FounderRuntimeCommandContractFactory.create(
                runtimeCommand
            );


        const dispatch =
            FounderRuntimeCommandDispatcher.dispatch(
                contract
            );


        return {

            success:
                dispatch.dispatched,

            commandId:
                dispatch.commandId,

            reason:
                dispatch.reason
        };
    }
}
