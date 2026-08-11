export interface StrategicAwarenessEvolutionExecutionResult {

    executionId:
        string;

    status:
        "PROPOSED" | "REJECTED";

    mutationAllowed:
        boolean;

}
