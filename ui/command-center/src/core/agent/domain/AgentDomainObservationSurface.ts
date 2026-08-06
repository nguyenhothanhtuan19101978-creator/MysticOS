export interface AgentDomainObservationSurface<TObservation> {
    latest():
        TObservation | undefined;

    history():
        readonly TObservation[];
}