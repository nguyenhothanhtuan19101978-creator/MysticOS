import type {
    ArchitectureDecision
} from "../ArchitectureDecision";


export const initialArchitectureDecisions:
    ArchitectureDecision[] = [


    {

        id:
            "arch-exception-layer-001",

        type:
            "LAYER_EXCEPTION",

        target:
            "known-layer-violations",

        status:
            "approved",

        reason:
            "Accepted architecture exceptions preserved by Council decision",

        createdAt:
            Date.now(),

        approvedAt:
            Date.now()

    }


];
