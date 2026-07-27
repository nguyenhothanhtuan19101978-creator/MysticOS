/**
 * MysticOS Architecture Intelligence
 *
 * ArchitectureHistoryCleanup
 *
 * Cleans invalid architecture snapshots.
 *
 * MCK-019.C.6.6.1.5
 */


import fs from "fs";

import path from "path";


import {
    ArchitectureSnapshot,
    ArchitectureHistory
} from "./ArchitectureHistory";


import {
    HistoryValidator
} from "./HistoryValidator";







export interface CleanupResult {


    valid:number;


    invalid:number;


    removed:string[];


}







export class ArchitectureHistoryCleanup {






    private historyDirectory:string;


    private quarantineDirectory:string;






    constructor(){


        this.historyDirectory =
            path.resolve(
                "tools/architecture/history"
            );



        this.quarantineDirectory =
            path.resolve(
                "tools/architecture/history/quarantine"
            );



        this.ensureDirectories();


    }









    cleanup():
    CleanupResult {


        const removed:string[] =
        [];



        let valid = 0;


        let invalid = 0;





        const files =
            fs.readdirSync(
                this.historyDirectory
            )
            .filter(
                file =>
                    file.endsWith(".json")
            );






        for(
            const file of files
        ){



            const fullPath =
                path.join(
                    this.historyDirectory,
                    file
                );




            try{


                const snapshot:
                ArchitectureSnapshot =
                JSON.parse(
                    fs.readFileSync(
                        fullPath,
                        "utf8"
                    )
                );




                const result =
                    HistoryValidator.validate(
                        snapshot
                    );





                if(
                    result.valid
                ){

                    valid++;

                }
                else
                {

                    invalid++;


                    const target =
                        path.join(
                            this.quarantineDirectory,
                            file
                        );



                    fs.renameSync(
                        fullPath,
                        target
                    );



                    removed.push(
                        file
                    );

                }



            }
            catch{


                invalid++;


                const target =
                    path.join(
                        this.quarantineDirectory,
                        file
                    );


                fs.renameSync(
                    fullPath,
                    target
                );


                removed.push(
                    file
                );


            }


        }






        return {


            valid,


            invalid,


            removed


        };


    }









    private ensureDirectories(){


        if(
            !fs.existsSync(
                this.quarantineDirectory
            )
        ){

            fs.mkdirSync(
                this.quarantineDirectory,
                {
                    recursive:true
                }
            );

        }


    }




}