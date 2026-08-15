import type {
    MysticOSArchitectAdaptiveReasoning
} from "./MysticOSArchitectAdaptiveReasoning";

export interface MysticOSArchitectPairAdaptation {

    pairId:string;

    primaryAdjustment:
        "REINFORCE"
        | "CAUTION"
        | "AVOID"
        | "ESCALATE";

    secondaryAdjustment:
        "REINFORCE"
        | "CAUTION"
        | "AVOID"
        | "ESCALATE";

    reasoningDifference:string;

    lessons:string[];

}

export class MysticOSArchitectPairAdaptationAdapter {

    combine(
        architectA:MysticOSArchitectAdaptiveReasoning,
        architectB:MysticOSArchitectAdaptiveReasoning
    ):MysticOSArchitectPairAdaptation {

        if (
            architectA.pairId !==
            architectB.pairId
        ){

            throw new Error(
                "Architect reasoning inputs must belong to the same pair."
            );

        }

        return {

            pairId:
                architectA.pairId,

            primaryAdjustment:
                architectA.adjustment,

            secondaryAdjustment:
                architectB.adjustment,

            reasoningDifference:
                architectA.adjustment ===
                architectB.adjustment

                    ? "Both architects share the same experience-derived adjustment."

                    : "Architects retain distinct experience-derived reasoning adjustments for adversarial comparison.",

            lessons:
                [
                    ...architectA.lessons,
                    ...architectB.lessons
                ]

        };

    }

}
