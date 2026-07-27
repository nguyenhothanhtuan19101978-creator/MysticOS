/**
 * MysticOS Architecture Intelligence
 *
 * ArchitectureHistory
 *
 * Stores architecture evolution snapshots.
 */


import fs from "fs";

import path from "path";




export interface ArchitectureSnapshot {


    timestamp:string;


    score:number;


    health:string;


    risk:string;


    trend:string;


    files:number;


    imports:number;


    cycles:number;


    violations:number;


}







export class ArchitectureHistory {




    private directory:string;





    constructor(){

        this.directory =
            path.resolve(
                "tools/architecture/history"
            );


        this.ensureDirectory();

    }







    /**
     * Save snapshot
     */
    save(
        snapshot:ArchitectureSnapshot
    ){

        const filename =
            snapshot.timestamp
            .replace(
                /[:.]/g,
                "-"
            )
            +
            ".json";



        const file =
            path.join(
                this.directory,
                filename
            );



        fs.writeFileSync(

            file,

            JSON.stringify(
                snapshot,
                null,
                4
            ),

            "utf8"

        );

    }








    /**
     * Load all history
     */
    load():
    ArchitectureSnapshot[] {


        const files =
            fs.readdirSync(
                this.directory
            )
            .filter(
                file =>
                    file.endsWith(".json")
            );



        return files.map(

            file =>

                JSON.parse(

                    fs.readFileSync(

                        path.join(
                            this.directory,
                            file
                        ),

                        "utf8"

                    )

                )

        );


    }







    /**
     * Latest snapshot
     */
    latest():
    ArchitectureSnapshot | null {


        const history =
            this.load();



        if(
            history.length === 0
        ){

            return null;

        }



        return history[
            history.length - 1
        ];

    }








    private ensureDirectory(){

        if(
            !fs.existsSync(
                this.directory
            )
        ){

            fs.mkdirSync(
                this.directory,
                {
                    recursive:true
                }
            );

        }

    }



}