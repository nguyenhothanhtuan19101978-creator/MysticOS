/**
 * MysticOS Founder Approval Queue
 *
 * MXA-AUTO-001.A.5.3.3
 *
 * Manages Constitution proposals waiting
 * for Founder decision.
 */


import fs from "fs";
import path from "path";


export class FounderApprovalQueue {


    private directory:string;



    constructor(){


        this.directory =
            path.resolve(
                "docs/constitution/proposals"
            );


    }



    listPending(){


        if(
            !fs.existsSync(
                this.directory
            )
        ){

            return [];

        }



        return fs.readdirSync(
            this.directory
        )
        .filter(
            file =>
                file.endsWith(".json")
        )
        .map(
            file => ({

                file,

                status:
                    "PENDING_FOUNDER_APPROVAL"

            })
        );


    }



    getCount(){


        return this.listPending()
            .length;


    }


}
