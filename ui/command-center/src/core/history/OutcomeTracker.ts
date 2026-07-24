// src/core/history/OutcomeTracker.ts


import {

    DecisionHistory

}

from "./DecisionHistory";





export class OutcomeTracker {



private history:

DecisionHistory;





constructor(

    history:DecisionHistory

){


    this.history =

        history;


}





updateOutcome(

    decisionId:string,

    success:boolean,

    feedback:string

){


    const records =

        this.history.find(

            decisionId

        );





    records.forEach(

        record => {


            record.success =

                success;


            record.feedback =

                feedback;


        }

    );



}



}