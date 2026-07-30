/**
 * MysticOS Governance Memory Connector
 *
 * MXA-AUTO-002.B.5
 *
 * Read/write bridge for governance memory.
 *
 * Does not make decisions.
 */


import fs from "fs";


const FILE =
    "docs/council/memory/governance-memory.json";



export class GovernanceMemoryConnector {



    store(
        record:any
    ){


        let memory:any[] = [];


        if(
            fs.existsSync(FILE)
        ){

            memory =
                JSON.parse(
                    fs.readFileSync(
                        FILE,
                        "utf8"
                    )
                );

        }



        memory.push({

            type:
                "GOVERNANCE_DECISION_MEMORY",


            timestamp:
                new Date()
                    .toISOString(),


            data:
                record


        });



        fs.mkdirSync(
            "docs/council/memory",
            {
                recursive:true
            }
        );


        fs.writeFileSync(
            FILE,
            JSON.stringify(
                memory,
                null,
                2
            ),
            "utf8"
        );


        return record;


    }



    read(){


        if(
            !fs.existsSync(FILE)
        ){

            return [];

        }


        return JSON.parse(
            fs.readFileSync(
                FILE,
                "utf8"
            )
        );


    }


}
