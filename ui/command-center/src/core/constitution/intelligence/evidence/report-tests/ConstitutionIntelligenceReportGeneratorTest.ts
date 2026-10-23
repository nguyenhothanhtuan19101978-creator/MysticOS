import {

    ConstitutionIntelligenceReportGenerator

} from "../ConstitutionIntelligenceReportGenerator";



export class ConstitutionIntelligenceReportGeneratorTest {



    run(){


        const generator =

            new ConstitutionIntelligenceReportGenerator();





        const report =

            generator.generate(

                "CONSTITUTION-V1",

                [

                    {

                        evidenceId:

                            "EVIDENCE-001",


                        type:

                            "AUDIT",


                        source:

                            "Audit Intelligence",


                        summary:

                            "Audit completed",


                        confidence:

                            0.95,


                        timestamp:

                            Date.now()

                    }

                ]

            );





        return {


            success:

                report.health ===

                "HEALTHY",


            confidence:

                report.averageConfidence

        };

    }

}