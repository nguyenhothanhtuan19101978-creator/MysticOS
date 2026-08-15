import type {
    MysticOSArchitectPairCapabilityState
} from "./MysticOSArchitectPairCapabilityState";

import type {
    MysticOSArchitectCapabilitySyncProposal
} from "./MysticOSArchitectCapabilitySyncProposal";

export class MysticOSArchitectPairCapabilitySyncCoordinator {

    createProposal(
        state:MysticOSArchitectPairCapabilityState,
        sourceArchitectId:string,
        targetArchitectId:string,
        verificationId:string
    ):MysticOSArchitectCapabilitySyncProposal {

        if (
            state.state !==
            "DIVERGED"
        ){

            throw new Error(
                "Synchronization proposal requires diverged capability state."
            );

        }

        if (
            !state.architectAVersionId &&
            !state.architectBVersionId
        ){

            throw new Error(
                "No capability version exists to synchronize."
            );

        }

        const sourceVersionId =
            sourceArchitectId ===
            "architect-A"
                ? state.architectAVersionId
                : state.architectBVersionId;

        if (
            !sourceVersionId
        ){

            throw new Error(
                "Source architect has no capability version."
            );

        }

        return {

            proposalId:
                state.pairId +
                "-" +
                state.capabilityId +
                "-sync-" +
                Date.now(),

            pairId:
                state.pairId,

            capabilityId:
                state.capabilityId,

            sourceVersionId,

            targetArchitectId,

            sourceArchitectId,

            verificationId,

            reason:
                "Pair capability state must converge on a verified version.",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
