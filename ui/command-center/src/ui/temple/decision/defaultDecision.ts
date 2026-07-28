// src/ui/temple/decision/defaultDecision.ts


import {

    IntentDecisionEngine

} from "./IntentDecisionEngine";


import {

    PurposePlanner

} from "./PurposePlanner";





export const decisionEngine =

new IntentDecisionEngine();





export const purposePlanner =

new PurposePlanner();





export const initialDecision =

decisionEngine.decide(

    "mystic-temple",

    "LEARNING"

);





export const initialGoal =

purposePlanner.createGoal(

    "IMPROVE INTELLIGENCE"

);