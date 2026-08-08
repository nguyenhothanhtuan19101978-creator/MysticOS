import type {
    WorldEventContract
} from "./WorldEventContract";


export interface GovernanceEventFilterResult {

    allowed: boolean;

    reason: string;

}



export class GovernanceEventFilter {


    evaluate(
        event: WorldEventContract
    ): GovernanceEventFilterResult {


        if (
            this.isForbiddenTransition(event)
        ) {

            return {

                allowed: false,

                reason:
                    "Governance boundary violation"

            };

        }



        return {

            allowed: true,

            reason:
                "Event approved by governance filter"

        };

    }



    private isForbiddenTransition(
        event: WorldEventContract
    ): boolean {


        if (

            event.sourceWorld ===
            "MACHINE_WORLD"

            &&

            event.eventType ===
            "GOVERNANCE_UPDATED"

            &&

            event.targetWorld ===
            "CONSTITUTION_WORLD"

        ) {

            return true;

        }



        return false;

    }

}