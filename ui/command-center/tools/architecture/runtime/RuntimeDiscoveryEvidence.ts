import fs from "fs";
import path from "path";


import {
    RuntimeReportData
} from "./RuntimeReport";


import {
    RuntimeEvidenceContext
} from "./RuntimeEvidenceContext";





export interface RuntimeEvidenceSnapshot {


    timestamp:string;


    report:RuntimeReportData;


    context:RuntimeEvidenceContext;



}








export class RuntimeDiscoveryEvidence {



    constructor(

        private readonly directory =
            "tools/architecture/runtime/history"

    ){}





    save(

        report:RuntimeReportData,

        context:RuntimeEvidenceContext

    ):RuntimeEvidenceSnapshot {




        const snapshot:
        RuntimeEvidenceSnapshot =
        {


            timestamp:

                new Date()

                    .toISOString(),



            report,



            context



        };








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








        const fileName =

            snapshot.timestamp

                .replace(

                    /[:.]/g,

                    "-"

                )

                + ".json";








        fs.writeFileSync(



            path.join(

                this.directory,

                fileName

            ),




            JSON.stringify(

                snapshot,

                null,

                4

            ),




            "utf8"



        );








        return snapshot;



    }









    load():

    RuntimeEvidenceSnapshot[] {





        if(

            !fs.existsSync(

                this.directory

            )

        ){

            return [];

        }









        return fs

            .readdirSync(

                this.directory

            )

            .filter(

                file =>

                    file.endsWith(".json")

            )

            .map(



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



}