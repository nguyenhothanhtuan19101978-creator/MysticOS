import type {
    MysticOSArchitectPairCapabilityState
} from "./MysticOSArchitectPairCapabilityState";

export class MysticOSArchitectSharedCapabilityRegistry {

    private readonly states =
        new Map<
            string,
            MysticOSArchitectPairCapabilityState
        >();

    private key(
        pairId:string,
        capabilityId:string
    ){

        return (
            pairId +
            "::" +
            capabilityId
        );

    }

    register(
        state:MysticOSArchitectPairCapabilityState
    ){

        if (
            !state.sealed
        ){

            throw new Error(
                "Only sealed pair capability states may be registered."
            );

        }

        this.states.set(
            this.key(
                state.pairId,
                state.capabilityId
            ),
            state
        );

        return state;

    }

    get(
        pairId:string,
        capabilityId:string
    ){

        return this.states.get(
            this.key(
                pairId,
                capabilityId
            )
        );

    }

    getSynchronized(){

        return [
            ...this.states.values()
        ].filter(
            state =>
                state.state ===
                "SYNCHRONIZED"
        );

    }

}
