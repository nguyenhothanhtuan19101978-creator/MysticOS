import type { OperationalAssignment } from "./OperationalAssignment";
import type { OperationalAssignmentStoreContract } from "./OperationalAssignmentStoreContract";

function cloneAssignment(assignment: OperationalAssignment): OperationalAssignment {
    return { ...assignment, resource: [...assignment.resource] };
}

export class OperationalAssignmentStore implements OperationalAssignmentStoreContract {
    private assignments: OperationalAssignment[] = [];

    getAll(): OperationalAssignment[] {
        return this.assignments.map(cloneAssignment);
    }

    getById(id: string): OperationalAssignment | undefined {
        const assignment = this.assignments.find(item => item.id === id);
        return assignment ? cloneAssignment(assignment) : undefined;
    }

    replaceAll(assignments: OperationalAssignment[]): void {
        this.assignments = assignments.map(cloneAssignment);
    }

    upsert(assignment: OperationalAssignment): void {
        const copy = cloneAssignment(assignment);
        const index = this.assignments.findIndex(item => item.id === copy.id);
        if (index === -1) {
            this.assignments.push(copy);
            return;
        }
        this.assignments[index] = copy;
    }
}
