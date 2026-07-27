// src/core/intelligence/memory/InsightMemory.ts


import type {

    RuntimeInsight

} from "../RuntimeInsight";



import type {

    InsightRecord

} from "./InsightRecord";







export class InsightMemory {



    private records:
        InsightRecord[] = [];







    store(

        insight:RuntimeInsight

    ):InsightRecord {



        const record:InsightRecord = {


            ...insight,


            createdAt:
                Date.now(),


            accessed:
                0,


            status:
                "new"


        };



        this.records.push(
            record
        );



        if(
            this.records.length > 500
        ){

            this.records.shift();

        }



        return record;


    }








    all():

    InsightRecord[] {


        return [

            ...this.records

        ];


    }








    latest(

        count:number = 20

    ):


    InsightRecord[] {


        return this.records.slice(
            -count
        );


    }








    findByCategory(

        category:string

    ):


    InsightRecord[] {



        return this.records.filter(

            item =>

                item.category === category

        );


    }








    count():

    number {


        return this.records.length;


    }





    clear():

    void {


        this.records = [];


    }


}