import type {
    ExecutionEvidenceContract
} from "../contract/ExecutionEvidenceContract";


import {
    ExecutionEvidenceAdapter
} from "./ExecutionEvidenceAdapter";



export class ExecutionEvidenceRuntimeBridge {



    private readonly adapter:

        ExecutionEvidenceAdapter;



    constructor(

        adapter?:

            ExecutionEvidenceAdapter

    ) {

        this.adapter =

            adapter ??

            new ExecutionEvidenceAdapter();

    }



    capture(

        evidence:

            ExecutionEvidenceContract

    ): ExecutionEvidenceContract {



        return this.adapter.captureExecutionEvidence(

            evidence

        );

    }

}