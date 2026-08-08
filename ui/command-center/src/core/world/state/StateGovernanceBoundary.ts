import type {
    WorldIdentifier
} from "../events/WorldEventContract";


import type {
    WorldStateContract
} from "./WorldStateContract";



export interface StateGovernanceResult {


    allowed:
        boolean;


    reason:
        string;

}



export class StateGovernanceBoundary {



    evaluate(
        sourceWorld: WorldIdentifier,

        state: WorldStateContract

    ):
        StateGovernanceResult {



        if (

            sourceWorld !==
            state.world

        ) {


            return {


                allowed:
                    false,


                reason:
                    "World cannot modify foreign state"

            };

        }



        return {


            allowed:
                true,


            reason:
                "State update authorized"

        };

    }

}