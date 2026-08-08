import type {
    MCKExecutionEvidence
} from "./MCKExecutionEvidenceContract";



export class MCKExecutionEvidenceLedger {



    private readonly records:
        MCKExecutionEvidence[] = [];



    append(
        evidence:
            MCKExecutionEvidence
    ):
        void {


        this.records.push(
            evidence
        );

    }



    getAll():
        MCKExecutionEvidence[] {


        return [
            ...this.records
        ];

    }



    latest():
        MCKExecutionEvidence | undefined {


        return this.records[
            this.records.length - 1
        ];

    }


}