// src/core/interaction/InteractionManager.ts


import type {
    InteractionTarget
}
from "./InteractionTarget";



class InteractionManager {



private targets:

Map<string,InteractionTarget>

=
new Map();





register(
    target:InteractionTarget
){

    this.targets.set(

        target.id,

        target

    );

}





get(
    id:string
){

    return this.targets.get(
        id
    );

}





remove(
    id:string
){

    this.targets.delete(
        id
    );

}





list(){

    return [

        ...this.targets.values()

    ];

}


}



export const interactionManager =

new InteractionManager();