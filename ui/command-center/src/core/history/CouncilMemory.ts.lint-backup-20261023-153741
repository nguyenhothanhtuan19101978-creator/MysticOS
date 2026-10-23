// src/core/history/CouncilMemory.ts


import {

    DecisionHistory

}

from "./DecisionHistory";



import {

    OutcomeTracker

}

from "./OutcomeTracker";





export class CouncilMemory {



history:

DecisionHistory;


outcome:

OutcomeTracker;





constructor(){


    this.history =

        new DecisionHistory();



    this.outcome =

        new OutcomeTracker(

            this.history

        );


}





remember(

    record:any

){


    this.history.add(

        record

    );


}





recall(){

    return this.history.all();

}



}