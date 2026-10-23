import type {
    FounderEvolutionIntent
} from "./FounderEvolutionIntentContract";


export interface FounderEvolutionDirection {

    domain: string;

    objective: string;

    priority:
        | "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";

    guidance: string;

    authority:
        "FOUNDER";

    generatedAt: number;
}


export class FounderEvolutionDirectionEngine {


    analyze(
        intent: FounderEvolutionIntent
    ): FounderEvolutionDirection {


        return {

            domain:
                intent.domain,

            objective:
                intent.objective,

            priority:
                intent.priority,

            guidance:
                `Evolution direction established for ${intent.domain}`,

            authority:
                "FOUNDER",

            generatedAt:
                Date.now()
        };
    }
}