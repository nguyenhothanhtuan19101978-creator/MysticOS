import type { FounderRuntimeCommandContract }
from "./FounderRuntimeCommandContract";


export interface RuntimeDispatchResult {

    dispatched: boolean;

    source: string;

    commandId: string;

    reason: string;
}


export class FounderRuntimeCommandDispatcher {


    static dispatch(
        contract: FounderRuntimeCommandContract
    ): RuntimeDispatchResult {


        if (!contract.verified) {

            return {

                dispatched: false,

                source: contract.source,

                commandId:
                    contract.command.id,

                reason:
                    "Runtime command contract not verified"
            };
        }


        return {

            dispatched: true,

            source: contract.source,

            commandId:
                contract.command.id,

            reason:
                "Founder runtime command dispatched"
        };
    }
}
