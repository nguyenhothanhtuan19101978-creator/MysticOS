import type {
    MysticOSArchitectCapabilityAssessment
} from "./MysticOSArchitectCapabilityAssessment";

import type {
    MysticOSArchitectImprovementProposal
} from "./MysticOSArchitectImprovementProposal";

import type {
    MysticOSArchitectImprovementExecution
} from "./MysticOSArchitectImprovementExecutor";

export class MysticOSArchitectImprovementRegistry {

    private readonly assessments =
        new Map<
            string,
            MysticOSArchitectCapabilityAssessment
        >();

    private readonly proposals =
        new Map<
            string,
            MysticOSArchitectImprovementProposal
        >();

    private readonly executions =
        new Map<
            string,
            MysticOSArchitectImprovementExecution
        >();

    registerAssessment(
        assessment:MysticOSArchitectCapabilityAssessment
    ){

        this.assessments.set(
            assessment.assessmentId,
            assessment
        );

        return assessment;

    }

    registerProposal(
        proposal:MysticOSArchitectImprovementProposal
    ){

        this.proposals.set(
            proposal.proposalId,
            proposal
        );

        return proposal;

    }

    registerExecution(
        execution:MysticOSArchitectImprovementExecution
    ){

        this.executions.set(
            execution.executionId,
            execution
        );

        return execution;

    }

    getArchitectAssessments(
        architectId:string
    ){

        return [
            ...this.assessments.values()
        ].filter(
            assessment =>
                assessment.architectId ===
                architectId
        );

    }

    getArchitectProposals(
        architectId:string
    ){

        return [
            ...this.proposals.values()
        ].filter(
            proposal =>
                proposal.architectId ===
                architectId
        );

    }

}
