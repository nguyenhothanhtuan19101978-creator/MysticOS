/**
 * Mystic Eye Runtime Connector
 *
 * MXA-EYE-001.A.3
 *
 * Responsibility:
 * Observe runtime environment.
 *
 * No decision authority.
 */


import fs from "fs";


export class RuntimeEyeConnector {



    observe(){


        const packageFile =
            "package.json";



        let scripts:any = {};



        if(
            fs.existsSync(packageFile)
        ){


            const pkg =

            JSON.parse(

                fs.readFileSync(
                    packageFile,
                    "utf8"
                )

            );


            scripts =
                pkg.scripts ?? {};

        }



        return {


            source:
                "RUNTIME_ENVIRONMENT",


            status:
                "OBSERVED",


            signals:{


                nodeVersion:
                    process.version,


                platform:
                    process.platform,


                availableCommands:
                    Object.keys(
                        scripts
                    ),


                buildCommandAvailable:
                    Boolean(
                        scripts.build
                    )


            }


        };


    }


}
