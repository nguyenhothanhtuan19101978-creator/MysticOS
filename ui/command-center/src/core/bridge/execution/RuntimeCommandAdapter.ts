import type {
    ExecutionRequestContract
}
from "../contracts/ExecutionRequestContract";


import type {
    RuntimeCommandContract
}
from "../contracts/RuntimeCommandContract";


export class RuntimeCommandAdapter {


    adapt(
        request:ExecutionRequestContract
    )
    :
    RuntimeCommandContract
    {

        return {

            commandId:
            `CMD-${Date.now()}`,

            command:
            request.command,

            authority:
            request.authority,

            evidenceRequired:
            request.requireEvidence,

            createdAt:
            Date.now()

        };

    }

}
