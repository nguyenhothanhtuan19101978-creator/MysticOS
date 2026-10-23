import type {
    WorldIdentifier
} from "../events/WorldEventContract";


import type {
    WorldStateContract
} from "./WorldStateContract";


import {
    UnifiedStateRegistry
} from "./UnifiedStateRegistry";



export interface StateSyncResult {


    synchronized:
        boolean;


    world:
        WorldIdentifier;


    version:
        number;


    reason:
        string;

}



export class StateSynchronizationEngine {


    private readonly registry:
        UnifiedStateRegistry;



    constructor(
        registry:
            UnifiedStateRegistry
    ) {

        this.registry =
            registry;

    }





    synchronize(
        state: WorldStateContract
    ):
        StateSyncResult {


        const current =
            this.registry.get(
                state.world
            );



        if (

            current &&

            state.version <
            current.version

        ) {


            return {

                synchronized:
                    false,


                world:
                    state.world,


                version:
                    state.version,


                reason:
                    "State version is older than registry state"

            };

        }



        this.registry.update(
            state
        );



        return {

            synchronized:
                true,


            world:
                state.world,


            version:
                state.version,


            reason:
                "State synchronized successfully"

        };

    }

}