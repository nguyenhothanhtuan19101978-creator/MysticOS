export interface RealitySimulationScenario {
    id: string;
    description: string;
    parameters: Record<string, unknown>;
}

export interface RealitySimulationOutcome {
    scenarioId: string;
    score: number;
    risks: string[];
    benefits: string[];
}

export interface RealitySimulationIntelligenceResult {
    scenarioId: string;
    outcome: RealitySimulationOutcome;
    confidence: number;
}

export interface RealitySimulationIntelligenceContract {

    analyzeScenario(
        scenario: RealitySimulationScenario
    ): RealitySimulationIntelligenceResult;

}
