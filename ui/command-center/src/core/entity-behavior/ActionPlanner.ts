// src/core/entity-behavior/ActionPlanner.ts


import type {

    BehaviorRule

}

from "./BehaviorRule";





export interface PlannedAction {


    entityId:string;


    action:string;


    priority:number;


}





export class ActionPlanner {



plan(

    rule:BehaviorRule

):PlannedAction {



    return {


        entityId:

        rule.entityId,



        action:

        rule.action,



        priority:

        rule.priority



    };



}



}