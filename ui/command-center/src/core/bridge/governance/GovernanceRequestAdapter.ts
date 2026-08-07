import type {
    FounderIntentContract
}
from "../contracts/FounderIntentContract";


import type {
    GovernanceRequestContract
}
from "../contracts/GovernanceRequestContract";


export class GovernanceRequestAdapter {


    adapt(
        intent:FounderIntentContract
    )
    :
    GovernanceRequestContract
    {

        return {

            requestId:
            `GOV-${Date.now()}`,

            intentId:
            intent.intentId,

            action:
            intent.action,

            target:
            intent.target,

            requestedAt:
            Date.now()

        };

    }

}
