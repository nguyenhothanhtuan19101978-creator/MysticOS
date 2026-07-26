/**
 * Governance Immune Memory
 *
 * Stores previous incidents
 */


import type {
    ThreatPattern
}
from "./ThreatPattern";





export class ImmuneMemory {



    private patterns:
        ThreatPattern[] = [];








    remember(

        signature:string

    ){


        const existing =

            this.patterns.find(

                item =>

                item.signature === signature

            );





        if(existing){


            existing.occurrences++;


        }

        else {


            this.patterns.push({

                id:

                    "pattern-"

                    +

                    Date.now(),


                signature,


                occurrences:

                    1,


                severity:

                    "UNKNOWN"


            });


        }


    }








    find(

        signature:string

    ){


        return this.patterns.find(

            item =>

            item.signature === signature

        );


    }








    list(){


        return [

            ...this.patterns

        ];


    }


}