// src/core/entity/EntityService.ts


import {

    entityManager

}

from "./EntityManager";



import type {

    Entity

}

from "./Entity";





export class EntityService {





create(

    entity:Entity

){


    entityManager.register(
        entity
    );


    console.log(

        "🌌 Entity Created:",

        entity

    );



    return entity;


}





get(

    id:string

){


    return entityManager.get(
        id
    );


}





remove(

    id:string

){


    entityManager.remove(
        id
    );


}





all(){

    return entityManager.list();

}



}





export const entityService =

new EntityService();