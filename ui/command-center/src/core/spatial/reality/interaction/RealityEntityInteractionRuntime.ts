import type {
    RealityEntityInteractionContract
}
from "./RealityEntityInteractionContract";


import type {
    RealityEntityInteractionState
}
from "./RealityEntityInteractionState";


export class RealityEntityInteractionRuntime {


    private state:
        RealityEntityInteractionState[] = [];


    register(
        entity:
        RealityEntityInteractionContract
    ){

        this.state.push({

            entityId:
                entity.entityId,

            active:true

        });

    }


    interact(
        entityId:string,
        action:string
    ){

        const entity =
            this.state.find(
                item =>
                item.entityId === entityId
            );


        if(!entity){
            return false;
        }


        entity.lastInteraction =
            action;


        return true;

    }


    getState(){

        return this.state;

    }

}
