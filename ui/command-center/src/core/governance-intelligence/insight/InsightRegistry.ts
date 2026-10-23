import type {

    GovernanceInsightRecord

}

from "./GovernanceInsightRecord";





export class InsightRegistry {



    private records:

        GovernanceInsightRecord[];



    constructor(){


        this.records = [];

    }





    register(

        record:GovernanceInsightRecord

    ):void {


        this.records.push(

            record

        );


    }





    getAll():

        GovernanceInsightRecord[] {


        return [

            ...this.records

        ];

    }





    findByCategory(

        category:string

    ) {


        return this.records.filter(

            record =>

                record.category === category

        );


    }





    clear():void {


        this.records = [];

    }



}





export const insightRegistry =

    new InsightRegistry();

