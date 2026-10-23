/**
 * MCK-UI-003.11.3
 *
 * Agent Domain Runtime Intelligence UI Surface Contract
 *
 * Responsibility:
 * - Provide read-only intelligence observation contract for UI layer.
 * - Prevent UI coupling with runtime intelligence implementation.
 *
 * Boundary:
 * UI observes.
 * Domain decides.
 * Governance authorizes.
 */

export type AgentDomainRuntimeIntelligenceUIHealth =
    | "healthy"
    | "warning"
    | "critical";


export type AgentDomainRuntimeIntelligenceUIEvidenceCategory =
    | "runtime"
    | "constitution"
    | "memory"
    | "governance";


export type AgentDomainRuntimeIntelligenceUIEvidenceSeverity =
    | "info"
    | "warning"
    | "critical";


export interface AgentDomainRuntimeIntelligenceUIStatus {

    domain: string;

    health:
        AgentDomainRuntimeIntelligenceUIHealth;

    confidence: number;

    observation: string;
}


export interface AgentDomainRuntimeIntelligenceUIEvidence {

    id: string;

    source: string;

    category:
        AgentDomainRuntimeIntelligenceUIEvidenceCategory;

    severity:
        AgentDomainRuntimeIntelligenceUIEvidenceSeverity;

    timestamp: number;
}


export interface AgentDomainRuntimeIntelligenceUIGovernanceState {

    state: string;

    observation: string;

    confidence: number;
}


export interface AgentDomainRuntimeIntelligenceUISurfaceContract {

    getStatus():
        AgentDomainRuntimeIntelligenceUIStatus;


    getEvidence():
        AgentDomainRuntimeIntelligenceUIEvidence[];


    getGovernanceState():
        AgentDomainRuntimeIntelligenceUIGovernanceState;

}
