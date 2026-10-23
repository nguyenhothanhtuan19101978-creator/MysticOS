import type { AgentDomainRuntimeObservation }
    from "./AgentDomainRuntimeObservation";

export class AgentDomainRuntimeObservationFactory {

    public create(
        source: string,
        message: string,
    ): AgentDomainRuntimeObservation {

        return {
            id: crypto.randomUUID(),
            source,
            message,
            timestamp: new Date().toISOString(),
        };

    }

}