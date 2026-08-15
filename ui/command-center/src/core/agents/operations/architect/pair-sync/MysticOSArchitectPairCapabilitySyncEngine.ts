import type {
    MysticOSArchitectPairCapabilityState
} from "./MysticOSArchitectPairCapabilityState";

export class MysticOSArchitectPairCapabilitySyncEngine {

    inspect(
        pairId:string,
        capabilityId:string,
        architectAVersionId:string | null,
        architectBVersionId:string | null
    ):MysticOSArchitectPairCapabilityState {

        if (
            !architectAVersionId ||
            !architectBVersionId
        ){

            return {

                pairId,

                capabilityId,

                architectAVersionId,

                architectBVersionId,

                sharedVersionId:
                    null,

                state:
                    "PENDING",

                synchronizedAt:
                    null,

                sealed:true

            };

        }

        if (
            architectAVersionId ===
            architectBVersionId
        ){

            return {

                pairId,

                capabilityId,

                architectAVersionId,

                architectBVersionId,

                sharedVersionId:
                    architectAVersionId,

                state:
                    "SYNCHRONIZED",

                synchronizedAt:
                    Date.now(),

                sealed:true

            };

        }

        return {

            pairId,

            capabilityId,

            architectAVersionId,

            architectBVersionId,

            sharedVersionId:
                null,

            state:
                "DIVERGED",

            synchronizedAt:
                null,

            sealed:true

        };

    }

    canUseAsSharedCapability(
        state:MysticOSArchitectPairCapabilityState
    ){

        if (
            !state.sealed
        ){

            throw new Error(
                "Unsealed capability state cannot become shared state."
            );

        }

        return {

            allowed:
                state.state ===
                "SYNCHRONIZED",

            reason:
                state.state ===
                "SYNCHRONIZED"
                    ? "Both architects use the same verified capability version."
                    : "Architect capability state is not synchronized."

        };

    }

}
