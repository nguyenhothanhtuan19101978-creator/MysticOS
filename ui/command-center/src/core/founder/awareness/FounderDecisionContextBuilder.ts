import type {
    FounderAwarenessContext
} from "./FounderAwarenessContract";


export interface FounderDecisionContext {

    summary: string;

    riskLevel:
        | "NORMAL"
        | "WARNING"
        | "CRITICAL";

    observationCount: number;

    authority: "FOUNDER";

    createdAt: number;
}


export class FounderDecisionContextBuilder {


    build(
        awareness:
            FounderAwarenessContext
    ): FounderDecisionContext {


        const critical =
            awareness.observations.some(
                item =>
                    item.severity ===
                    "CRITICAL"
            );


        const warning =
            awareness.observations.some(
                item =>
                    item.severity ===
                    "WARNING"
            );


        let riskLevel:
            "NORMAL"
            | "WARNING"
            | "CRITICAL";


        if (critical) {

            riskLevel = "CRITICAL";

        } else if (warning) {

            riskLevel = "WARNING";

        } else {

            riskLevel = "NORMAL";
        }


        return {

            summary:
                "Founder decision context generated",

            riskLevel,

            observationCount:
                awareness.observations.length,

            authority:
                "FOUNDER",

            createdAt:
                Date.now()
        };
    }
}