export interface StrategicAwarenessEvolutionAuthorizationDecision {

    decisionId:
        string;

    status:
        "AUTHORIZED" | "DENIED";

    requiresActivation:
        boolean;

}
