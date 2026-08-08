export type MachineExecutionStatus =
    | "SUCCESS"
    | "FAILED"
    | "PARTIAL";


export interface MachineExecutionEvidence {

    evidenceId: string;

    executionId: string;

    action: {
        type: string;
        target: string;
    };

    result: {
        status: MachineExecutionStatus;
        output?: unknown;
        error?: string;
    };

    governance: {
        approved: boolean;
        decisionId: string;
    };

    timestamp: number;
}