// src/core/entity/EntityManager.ts


import type {
    Entity
}
from "./Entity";



class EntityManager {



private entities:

Map<string,Entity>

=
new Map();





register(
    entity:Entity
){

    this.entities.set(

        entity.id,

        entity

    );


}





get(
    id:string
){

    return this.entities.get(
        id
    );

}





remove(
    id:string
){

    this.entities.delete(
        id
    );

}





list(){

    return [

        ...this.entities.values()

    ];

}





clear(){

    this.entities.clear();

}



}



export const entityManager =

new EntityManager();