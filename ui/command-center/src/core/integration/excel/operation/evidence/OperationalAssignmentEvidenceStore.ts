import type {
    OperationalAssignmentEvidence
} from "./contracts/OperationalAssignmentEvidenceContract";

export class OperationalAssignmentEvidenceStore {
    private records: OperationalAssignmentEvidence[] = [];

    append(evidence: OperationalAssignmentEvidence): void {
        this.records.push(evidence);
    }

    getAll(): OperationalAssignmentEvidence[] {
        return [...this.records];
    }

    replaceAll(records: OperationalAssignmentEvidence[]): void {
        this.records = [...records];
    }

    getByAssignment(assignmentId: string): OperationalAssignmentEvidence[] {
        return this.records.filter(item => item.assignmentId === assignmentId);
    }
}
