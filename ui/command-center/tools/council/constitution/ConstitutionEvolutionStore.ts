/**
 * MysticOS Constitution Evolution Store
 *
 * MXA-AUTO-002.B.10
 */


import fs from "fs";


const FILE =
"docs/council/constitution/evolution-history.json";



export class ConstitutionEvolutionStore {



    save(
        record:any
    ){


        let history:any[]=[];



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



        history.push(record);



        fs.mkdirSync(
            "docs/council/constitution",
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


}
