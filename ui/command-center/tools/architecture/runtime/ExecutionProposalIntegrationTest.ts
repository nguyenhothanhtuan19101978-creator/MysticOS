import { ExecutionProposalGenerator } from "../../../src/core/agent/execution/proposal/ExecutionProposalGenerator";
import { ExecutionProposalGovernanceAdapter } from "../../../src/core/agent/execution/proposal/ExecutionProposalGovernanceAdapter";

const generator =
  new ExecutionProposalGenerator();

const governance =
  new ExecutionProposalGovernanceAdapter();

const plan = {
  id: "continuation-test-001",

  source:
    "AUTONOMOUS_CONTINUATION_PLANNER",

  objective:
    "Improve runtime intelligence",

  rationale:
    "Detected capability expansion opportunity",

  priority:
    "HIGH" as const,

  confidence:
    0.85,

  requiresFounderApproval:
    true,

  createdAt:
    Date.now()
};

const proposal =
  generator.generate(plan);

const evidence =
  governance.createEvidence(proposal);

const result = {

  success:
    Boolean(proposal.id) &&
    Boolean(evidence.id) &&
    evidence.approvedRequired === true &&
    evidence.status === "PENDING_REVIEW",

  proposal,

  evidence
};

console.log(
  JSON.stringify(
    result,
    null,
    2
  )
);

if (!result.success) {
  process.exit(1);
}