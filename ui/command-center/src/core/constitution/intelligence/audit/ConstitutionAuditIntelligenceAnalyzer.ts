import type {

    ConstitutionAuditRecord,

    ConstitutionAuditIntelligenceReport

} from "./ConstitutionAuditIntelligenceContract";



export class ConstitutionAuditIntelligenceAnalyzer {



    analyze(

        constitutionId:

            string,

        audits:

            ConstitutionAuditRecord[]

    ):

        ConstitutionAuditIntelligenceReport {



        const passed =

            audits.filter(

                item =>

                    item.status === "PASS"

            ).length;




        const warnings =

            audits.filter(

                item =>

                    item.status === "WARNING"

            ).length;




        const failures =

            audits.filter(

                item =>

                    item.status === "FAIL"

            ).length;





        let health:

            "PASS"

            | "WARNING"

            | "FAIL";





        if(failures > 0){

            health = "FAIL";

        }

        else if(warnings > 0){

            health = "WARNING";

        }

        else {

            health = "PASS";

        }





        return {


            constitutionId,


            totalAudits:

                audits.length,


            passed,


            warnings,


            failures,


            health,


            generatedAt:

                Date.now()

        };

    }

}