import type {
    WorldIdentifier
} from "../events/WorldEventContract";


import type {
    WorldStateContract
} from "./WorldStateContract";



export class UnifiedStateRegistry {


    private states:
        Map<
            WorldIdentifier,
            WorldStateContract
        > = new Map();



    register(
        state: WorldStateContract
    ): void {


        this.states.set(

            state.world,

            state

        );

    }



    update(
        state: WorldStateContract
    ): void {


        const current =
            this.states.get(
                state.world
            );


        if (
            !current ||
            state.version >= current.version
        ) {

            this.states.set(

                state.world,

                state

            );

        }

    }



    get(
        world: WorldIdentifier
    ):
        WorldStateContract | undefined {


        return this.states.get(
            world
        );

    }



    has(
        world: WorldIdentifier
    ):
        boolean {


        return this.states.has(
            world
        );

    }



    getAll():
        WorldStateContract[] {


        return Array.from(
            this.states.values()
        );

    }



    clear(): void {

        this.states.clear();

    }

}