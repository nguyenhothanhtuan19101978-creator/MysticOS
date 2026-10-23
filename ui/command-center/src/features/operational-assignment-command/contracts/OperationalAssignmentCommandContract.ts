import type {
    OperationalAssignment
} from "../../../core/operation/assignment/OperationalAssignment";


export interface OperationalAssignmentCommandContract {

    getAssignments():
        OperationalAssignment[];


    createAssignment(
        assignment: OperationalAssignment
    ):
        void;

}