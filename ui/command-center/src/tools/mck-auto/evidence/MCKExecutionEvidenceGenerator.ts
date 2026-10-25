import type {
    MCKExecutionEvidence,
    MCKEvidenceType
} from "./MCKExecutionEvidenceContract";



export class MCKExecutionEvidenceGenerator {


    generate(

        mckId:
            string,

        type:
            MCKEvidenceType,

        message:
            string,

        approved:
            boolean

    ):
        MCKExecutionEvidence {



        return {


            evidenceId:
                `EVIDENCE-${Date.now()}`,


            mckId,


            type,


            message,


            approved,


            timestamp:
                Date.now()


        };

    }


}