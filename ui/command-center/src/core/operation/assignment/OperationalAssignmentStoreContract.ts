import type { OperationalAssignment } from "./OperationalAssignment";

export interface OperationalAssignmentStoreContract {

    getAll(): OperationalAssignment[];

    getById(
        id: string
    ): OperationalAssignment | undefined;

    replaceAll(
        assignments: OperationalAssignment[]
    ): void;

    upsert(
        assignment: OperationalAssignment
    ): void;

}
