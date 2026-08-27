import type { OperationalAssignment } from "./OperationalAssignment";
import type { OperationalAssignmentStoreContract } from "./OperationalAssignmentStoreContract";

export class OperationalAssignmentStore
implements OperationalAssignmentStoreContract {

    private assignments: OperationalAssignment[] = [];


    getAll(): OperationalAssignment[] {

        return [
            ...this.assignments
        ];

    }


    getById(
        id: string
    ): OperationalAssignment | undefined {

        return this.assignments.find(
            assignment =>
                assignment.id === id
        );

    }


    replaceAll(
        assignments: OperationalAssignment[]
    ): void {

        this.assignments = [
            ...assignments
        ];

    }


    upsert(
        assignment: OperationalAssignment
    ): void {

        const index =
            this.assignments.findIndex(
                item =>
                    item.id === assignment.id
            );


        if (index === -1) {

            this.assignments.push(
                assignment
            );

            return;

        }


        this.assignments[index] =
            assignment;

    }

}
