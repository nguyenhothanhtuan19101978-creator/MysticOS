// src/core/runtime/EntityProcessor.ts


import {

    entityService

}

from "../entity";





export class EntityProcessor {





update(
    delta:number
){



    const entities =

        entityService.all();



    for(
        const entity
        of entities
    ){


        console.log(

            "ðŸ”„ Updating Entity:",

            entity.id,

            delta

        );


    }



}





}
