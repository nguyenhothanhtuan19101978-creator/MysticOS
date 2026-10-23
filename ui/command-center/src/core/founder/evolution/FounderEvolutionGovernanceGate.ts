import type {
    FounderEvolutionDirection
} from "./FounderEvolutionDirectionEngine";


export interface FounderEvolutionGovernanceResult {

    accepted: boolean;

    reason: string;

    authority:
        "FOUNDER";

    timestamp: number;
}


export class FounderEvolutionGovernanceGate {


    evaluate(
        direction:
            FounderEvolutionDirection
    ):
        FounderEvolutionGovernanceResult {


        if (
            direction.authority !==
            "FOUNDER"
        ) {

            return {

                accepted: false,

                reason:
                    "Evolution authority validation failed",

                authority:
                    "FOUNDER",

                timestamp:
                    Date.now()
            };
        }


        return {

            accepted: true,

            reason:
                "Founder evolution direction governance accepted",

            authority:
                "FOUNDER",

            timestamp:
                Date.now()
        };
    }
}