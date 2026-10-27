/**
 * MysticOS Decision Store
 *
 * MXA-AUTO-002.B.4
 *
 * Append-only decision storage.
 */


import fs from "fs";


const FILE =
    "docs/council/decisions/history.json";



export class DecisionStore {



    save(
        record: unknown
    ){


        let history: unknown[] = [];



        if(
            fs.existsSync(FILE)
        ){

            history =
                JSON.parse(
                    fs.readFileSync(
                        FILE,
                        "utf8"
                    )
                );

        }



        history.push(
            record
        );



        fs.mkdirSync(
            "docs/council/decisions",
            {
                recursive:true
            }
        );



        fs.writeFileSync(
            FILE,
            JSON.stringify(
                history,
                null,
                2
            ),
            "utf8"
        );



        return record;


    }



    list(){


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
