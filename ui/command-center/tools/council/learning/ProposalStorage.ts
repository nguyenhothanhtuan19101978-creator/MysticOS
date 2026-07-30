/**
 * MysticOS Constitution Proposal Storage
 *
 * MXA-AUTO-001.A.5.3.2
 *
 * Stores proposals for Founder review.
 */


import fs from "fs";
import path from "path";


export class ProposalStorage {



    private directory:string;



    constructor(){

        this.directory =
            path.resolve(
                "docs/constitution/proposals"
            );


        fs.mkdirSync(
            this.directory,
            {
                recursive:true
            }
        );

    }



    save(
        proposal:any
    ){


        const filename =
            "proposal-" +
            Date.now() +
            ".json";



        const target =
            path.join(
                this.directory,
                filename
            );



        fs.writeFileSync(

            target,

            JSON.stringify(
                proposal,
                null,
                2
            ),

            "utf8"

        );



        return target;

    }


}
