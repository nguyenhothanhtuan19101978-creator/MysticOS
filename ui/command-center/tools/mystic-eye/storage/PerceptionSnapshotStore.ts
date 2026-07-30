/**
 * Mystic Eye Perception Snapshot Store
 *
 * MXA-EYE-001.A.6
 *
 * Responsibility:
 * Persist unified perception history.
 *
 * No reasoning.
 * No decision.
 */

import fs from "fs";


export class PerceptionSnapshotStore {


    private file =
    "docs/mystic-eye/history/perception-history.json";



    save(
        snapshot:any
    ){


        let history:any[] = [];



        if(
            fs.existsSync(this.file)
        ){

            history = JSON.parse(

                fs.readFileSync(
                    this.file,
                    "utf8"
                )

            );

        }



        history.push({

            timestamp:
                new Date().toISOString(),

            snapshot

        });



        fs.writeFileSync(

            this.file,

            JSON.stringify(
                history,
                null,
                2
            ),

            "utf8"

        );



        return {


            saved:
                true,


            count:
                history.length


        };


    }



    load(){


        if(
            !fs.existsSync(this.file)
        ){

            return [];

        }



        return JSON.parse(

            fs.readFileSync(
                this.file,
                "utf8"
            )

        );


    }


}
