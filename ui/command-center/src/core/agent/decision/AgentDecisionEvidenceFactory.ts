import type { AgentDecisionEvidence } from "./AgentDecisionEvidence";
import type { AgentDecisionProposal } from "./AgentDecisionProposal";

export class AgentDecisionEvidenceFactory {
    create(
        proposal: AgentDecisionProposal,
    ): AgentDecisionEvidence {
        return {
            evidenceId: `evidence-${proposal.id}`,
            proposalId: proposal.id,
            source: "agent-decision-intelligence",
            observations: [
                proposal.summary,
            ],
            confidence: proposal.confidence,
            governanceState: "OBSERVED",
            generatedAt: new Date().toISOString(),
        };
    }
}