import type {
    MachineExecutionEvidence
} from "../machine/evidence/MachineExecutionEvidence";


export type ExecutionEvidenceValidationResult =
    | "ACCEPT"
    | "BLOCK"
    | "INVALID";


export class ExecutionEvidenceValidationGate {


    validate(
        evidence: MachineExecutionEvidence
    ): ExecutionEvidenceValidationResult {


        if (
            !evidence.executionId ||
            !evidence.evidenceId
        ) {
            return "INVALID";
        }


        if (
            !evidence.governance.approved
        ) {
            return "BLOCK";
        }


        return "ACCEPT";
    }

}