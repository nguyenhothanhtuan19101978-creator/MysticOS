import type {

    ThreatPatternRecord

}
from "./ThreatPatternTypes";





export class ThreatPatternRegistry {



    private patterns:

        ThreatPatternRecord[] = [];





    register(

        pattern:ThreatPatternRecord

    ):ThreatPatternRecord {



        this.patterns.push(pattern);


        return pattern;


    }





    findBySignature(

        signature:string

    ):ThreatPatternRecord | undefined {



        return this.patterns.find(

            pattern =>

                pattern.signature === signature

        );


    }





    getPatterns():

        ThreatPatternRecord[] {



        return [

            ...this.patterns

        ];


    }


}





export const threatPatternRegistry =

    new ThreatPatternRegistry();
