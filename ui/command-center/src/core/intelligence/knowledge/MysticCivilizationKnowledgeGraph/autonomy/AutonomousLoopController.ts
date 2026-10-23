import type { CivilizationObservation } from "./CivilizationObservation";

interface CivilizationAnalysis {
    analysis: string;
    next: string;
}

export class AutonomousLoopController {
    observe(observation: CivilizationObservation) {
        return { analysis: `Observed ${observation.event}`, next: "evaluate" };
    }

    decide(analysis: CivilizationAnalysis) {
        return { decision: "apply improvement", source: analysis.analysis };
    }
}