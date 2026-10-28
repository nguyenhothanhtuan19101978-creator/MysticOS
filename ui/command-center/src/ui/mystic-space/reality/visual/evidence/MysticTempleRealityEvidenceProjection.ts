import type {
    MysticTempleVisualRealityState
} from "../MysticTempleVisualRealityContract";


export interface MysticTempleRealityEvidenceRecord {

    source:
    string;

    realityId:
    string;

    presence:
    string;

    activityLevel:
    number;

    atmosphere:
    number;

    capturedAt:
    number;

}


export class MysticTempleRealityEvidenceProjection {


    capture(
        state: MysticTempleVisualRealityState
    ): MysticTempleRealityEvidenceRecord {


        return {

            source:
            "MysticTempleVisualReality",

            realityId:
            state.realityId,

            presence:
            state.presence,

            activityLevel:
            state.activityLevel,

            atmosphere:
            state.atmosphere,

            capturedAt:
            Date.now()

        };

    }


}