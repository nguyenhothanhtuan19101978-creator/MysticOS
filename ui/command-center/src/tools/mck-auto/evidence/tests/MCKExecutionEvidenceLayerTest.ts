import {
    MCKExecutionEvidenceGenerator
} from "../MCKExecutionEvidenceGenerator";


import {
    MCKExecutionEvidenceLedger
} from "../MCKExecutionEvidenceLedger";



export class MCKExecutionEvidenceLayerTest {



    run(){


        const generator =
            new MCKExecutionEvidenceGenerator();



        const ledger =
            new MCKExecutionEvidenceLedger();



        const evidence =
            generator.generate(

                "MCK-AUTO-014.4",

                "EXECUTION_COMPLETE",

                "Evidence layer generated",

                true

            );



        ledger.append(
            evidence
        );



        return {


            success:
                ledger.getAll().length === 1,


            evidence:
                ledger.latest()


        };

    }

}