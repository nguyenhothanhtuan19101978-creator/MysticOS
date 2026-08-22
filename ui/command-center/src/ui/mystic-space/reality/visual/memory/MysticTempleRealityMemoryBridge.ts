import {
    MysticBrainObservationIntake
} from "../../../../../core/intelligence/mystic-brain/intake/MysticBrainObservationIntake";


import type {
    MysticTempleRealityEvidenceRecord
} from "../evidence/MysticTempleRealityEvidenceProjection";


export class MysticTempleRealityMemoryBridge {


    private brain =
        new MysticBrainObservationIntake();



    remember(
        evidence: MysticTempleRealityEvidenceRecord
    ){


        return this.brain.receive({

            source:
            "MYSTIC_EYE",


            contextCount:
            1,


            state:
            evidence.activityLevel > 0.7
                ? "EVOLVING"
                : evidence.activityLevel > 0.3
                    ? "CHANGING"
                    : "STABLE"

        });

    }

}