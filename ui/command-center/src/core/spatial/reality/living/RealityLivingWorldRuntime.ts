import type {
    RealityLivingWorldContract
}
from "./RealityLivingWorldContract";


import type {
    RealityLivingEntityState
}
from "./RealityLivingEntityState";


export class RealityLivingWorldRuntime {


    private entities:
        RealityLivingEntityState[] = [];


    initialize(
        world:
        RealityLivingWorldContract
    ){

        this.entities =
            world.entities.map(
                entityId => ({

                    entityId,

                    presence:"present",

                    activity:"idle"

                })
            );

    }



    tick(){

        return {

            timestamp:
                Date.now(),

            entities:
                this.entities.length

        };

    }



    setActivity(
        entityId:string,
        activity:string
    ){

        const entity =
            this.entities.find(
                item =>
                item.entityId === entityId
            );


        if(!entity){
            return false;
        }


        entity.activity =
            activity;


        return true;

    }



    snapshot(){

        return this.entities;

    }

}
