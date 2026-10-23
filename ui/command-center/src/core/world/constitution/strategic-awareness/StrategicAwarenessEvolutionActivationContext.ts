export interface StrategicAwarenessEvolutionActivationContext {

    authorizationId:
        string;

    authorizationStatus:
        "AUTHORIZED" | "DENIED";

    activationEvidence:
        string[];

}
