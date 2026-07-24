// src/core/history/DecisionHistory.ts


import type {

    DecisionRecord

}

from "./DecisionRecord";





export class DecisionHistory {



private records:

DecisionRecord[]

=

[];





add(

    record:DecisionRecord

){


    this.records.push(

        record

    );


}





all(){

    return [

        ...this.records

    ];

}





find(

    decisionId:string

){


    return this.records.filter(

        record =>

        record.decisionId === decisionId

    );


}



}