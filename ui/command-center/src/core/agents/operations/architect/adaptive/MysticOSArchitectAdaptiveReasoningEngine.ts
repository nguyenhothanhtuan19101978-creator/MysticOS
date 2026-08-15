import type {
    MysticOSArchitectAdaptiveReasoning
} from "./MysticOSArchitectAdaptiveReasoning";

import type {
    MysticOSArchitectExperienceSignal
} from "./MysticOSArchitectExperienceSignal";

export class MysticOSArchitectAdaptiveReasoningEngine {

    derive(
        pairId:string,
        contextKey:string,
        signals:MysticOSArchitectExperienceSignal[]
    ):MysticOSArchitectAdaptiveReasoning {

        const relevant =
            signals.filter(
                signal =>
                    signal.sealed &&
                    signal.pairId ===
                    pairId &&
                    signal.contextKey ===
                    contextKey
            );

        if (
            relevant.length ===
            0
        ){

            return {

                reasoningId:
                    pairId +
                    "-adaptive-" +
                    Date.now(),

                pairId,

                contextKey,

                adjustment:
                    "ESCALATE",

                priorExperienceIds:[],

                lessons:
                    [
                        "No relevant experience exists; obtain new evidence before adapting reasoning."
                    ],

                rationale:
                    "Experience memory is insufficient for context-specific adaptation.",

                confidence:
                    0,

                constitutionOverrideAllowed:
                    false,

                founderIntentOverrideAllowed:
                    false,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        const successful =
            relevant.filter(
                signal =>
                    signal.outcome ===
                    "SUCCESS"
            );

        const modified =
            relevant.filter(
                signal =>
                    signal.outcome ===
                    "MODIFIED"
            );

        const failed =
            relevant.filter(
                signal =>
                    signal.outcome ===
                    "FAILED"
            );

        const escalated =
            relevant.filter(
                signal =>
                    signal.outcome ===
                    "ESCALATED"
            );

        let adjustment:
            "REINFORCE"
            | "CAUTION"
            | "AVOID"
            | "ESCALATE";

        let rationale:string;

        let confidence:number;

        if (
            escalated.length >
            0
        ){

            adjustment =
                "ESCALATE";

            rationale =
                "Previous authoritative uncertainty requires renewed evidence rather than inferred intent.";

            confidence =
                90;

        }
        else if (
            failed.length >
            successful.length
        ){

            adjustment =
                "AVOID";

            rationale =
                "Repeated failed outcomes indicate that the previous reasoning pattern should not be reused without materially new evidence.";

            confidence =
                85;

        }
        else if (
            modified.length >
            successful.length
        ){

            adjustment =
                "CAUTION";

            rationale =
                "Governance repeatedly modified the reasoning path; future proposals should incorporate those constraints earlier.";

            confidence =
                80;

        }
        else {

            adjustment =
                "REINFORCE";

            rationale =
                "Successful experience supports reuse of the reasoning pattern while validating evidence freshness.";

            confidence =
                82;

        }

        return {

            reasoningId:
                pairId +
                "-adaptive-" +
                Date.now(),

            pairId,

            contextKey,

            adjustment,

            priorExperienceIds:
                relevant.map(
                    signal =>
                        signal.experienceId
                ),

            lessons:
                relevant.map(
                    signal =>
                        signal.lesson
                ),

            rationale,

            confidence,

            constitutionOverrideAllowed:
                false,

            founderIntentOverrideAllowed:
                false,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
