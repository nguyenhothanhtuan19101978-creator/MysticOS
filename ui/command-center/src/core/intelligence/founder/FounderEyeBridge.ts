import {
    FounderIntelligenceSignal
} from "./FounderIntelligenceSignal";


export class FounderEyeBridge {


    createSignal(
        input:
        FounderIntelligenceSignal
    ):
    FounderIntelligenceSignal {


        return Object.freeze({
            ...input
        });

    }


}