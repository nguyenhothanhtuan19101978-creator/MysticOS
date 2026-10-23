export interface AgentDomainEvidenceSnapshot<TEvidence> {
    readonly evidence: TEvidence;
    readonly capturedAt: string;
}