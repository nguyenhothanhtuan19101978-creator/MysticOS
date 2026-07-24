// src/core/entity-behavior/EntityBehaviorEngine.ts


import {

    ActionPlanner

}

from "./ActionPlanner";


import type {

    EntityState

}

from "./EntityState";


import type {

    BehaviorRule

}

from "./BehaviorRule";





export class EntityBehaviorEngine {



private states:

EntityState[]

=

[];




private rules:

BehaviorRule[]

=

[];




private planner:

ActionPlanner;





constructor(){


    this.planner =

        new ActionPlanner();



}





registerState(

    state:EntityState

){


    this.states.push(state);


}





addRule(

    rule:BehaviorRule

){


    this.rules.push(rule);


}





execute(

    entityId:string

){



    const rule =

        this.rules.find(

            item => item.entityId === entityId

        );





    if(!rule){

        return null;

    }





    return this.planner.plan(

        rule

    );



}



}