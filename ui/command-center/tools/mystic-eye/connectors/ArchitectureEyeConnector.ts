/**
 * Mystic Eye Architecture Connector
 *
 * MXA-EYE-001.A.2
 *
 * Responsibility:
 * Observe architecture state.
 *
 * No decision authority.
 */


import fs from "fs";


export class ArchitectureEyeConnector {



    observe(){


        const reportFile =
        "architecture-report.json";



        if(
            !fs.existsSync(reportFile)
        ){


            return {


                source:
                    "ARCHITECTURE_SCANNER",


                status:
                    "NO_DATA",


                signals:{


                    message:
                    "Architecture report unavailable"


                }


            };


        }



        const report =

        JSON.parse(

            fs.readFileSync(
                reportFile,
                "utf8"
            )

        );



        return {


            source:
                "ARCHITECTURE_SCANNER",


            status:
                "OBSERVED",


            signals:{


                files:
                    report.files ?? 0,


                cycles:
                    report.cycles ?? 0,


                violations:
                    report.layerViolations ?? 0



            }


        };


    }


}
