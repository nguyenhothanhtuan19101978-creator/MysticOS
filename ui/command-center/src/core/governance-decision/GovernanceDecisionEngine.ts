// src/core/governance-decision/GovernanceDecisionEngine.ts


import {

    DecisionEvaluator

}

from "./DecisionEvaluator";


import type {

    DecisionContext

}

from "./DecisionContext";





export class GovernanceDecisionEngine {



private evaluator:

DecisionEvaluator;





constructor(){


    this.evaluator =

        new DecisionEvaluator();


}





decide(

    context:DecisionContext

){


    return this.evaluator.evaluate(

        context

    );


}





}