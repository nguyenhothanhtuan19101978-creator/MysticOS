import type {
    MysticOSArchitectDissentResolution
} from "./MysticOSArchitectDissentResolution";

import type {
    MysticOSArchitectConsensus
} from "./MysticOSArchitectConsensus";

export class MysticOSArchitectConsensusEngine {

    form(
        resolution:MysticOSArchitectDissentResolution
    ):MysticOSArchitectConsensus | null {

        if (
            !resolution.sealed
        ){

            throw new Error(
                "Unsealed resolution cannot form consensus."
            );

        }

        if (
            resolution.status ===
            "ARBITRATION_REQUIRED"
        ){

            return null;

        }

        if (
            resolution.status ===
            "UNCERTAIN"
        ){

            return null;

        }

        if (
            !resolution.acceptedProposition
        ){

            return null;

        }

        return {

            consensusId:
                resolution.resolutionId +
                "-consensus-" +
                Date.now(),

            pairId:
                resolution.pairId,

            resolutionId:
                resolution.resolutionId,

            proposition:
                resolution.acceptedProposition,

            supportingEvidenceIds:
                [
                    ...resolution.evidenceIds
                ],

            conditions:
                [
                    ...resolution.conditions
                ],

            dissentPreserved:
                true,

            confidence:
                resolution.confidence,

            governanceReady:
                true,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
