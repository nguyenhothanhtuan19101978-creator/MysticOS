// src/core/world-reaction/SpatialReactionEngine.ts


import type {

    ReactionRule

}

from "./ReactionRule";


import {

    WorldStateUpdater

}

from "./WorldStateUpdater";


import type {

    ReactionDecision

}

from "./ReactionDecision";





export class SpatialReactionEngine {



private rules:

ReactionRule[]

=

[];




private updater:

WorldStateUpdater;





constructor(){


    this.updater =

        new WorldStateUpdater();



}





addRule(

    rule:ReactionRule

){


    this.rules.push(rule);


}





react(

    eventType:string

):ReactionDecision | null {



    const rule =

        this.rules.find(

            item => item.eventType === eventType

        );





    if(!rule){

        return null;

    }





    this.updater.update(

        "lastReaction",

        rule.action

    );





    return {


        action:

        rule.action,



        target:

        eventType,



        confidence:

        rule.priority,



        timestamp:

        Date.now()



    };



}





state(){


    return this.updater.getState();


}



}