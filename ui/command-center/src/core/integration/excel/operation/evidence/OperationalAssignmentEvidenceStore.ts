import type {
    OperationalAssignmentEvidence
} from "./contracts/OperationalAssignmentEvidenceContract";

function cloneEvidence(evidence: OperationalAssignmentEvidence): OperationalAssignmentEvidence {
    return { ...evidence };
}

export class OperationalAssignmentEvidenceStore {
    private records: OperationalAssignmentEvidence[] = [];

    append(evidence: OperationalAssignmentEvidence): void {
        this.records.push(cloneEvidence(evidence));
    }

    getAll(): OperationalAssignmentEvidence[] {
        return this.records.map(cloneEvidence);
    }

    replaceAll(records: OperationalAssignmentEvidence[]): void {
        this.records = records.map(cloneEvidence);
    }

    getByAssignment(assignmentId: string): OperationalAssignmentEvidence[] {
        return this.records
            .filter(item => item.assignmentId === assignmentId)
            .map(cloneEvidence);
    }
}
