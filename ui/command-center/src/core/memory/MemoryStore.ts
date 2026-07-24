// src/core/memory/MemoryStore.ts


import type {
    MemoryItem
}
from "./MemoryItem";





export class MemoryStore {



private memories:

MemoryItem[]

=

[];





private cache:

Map<string, unknown>

=

new Map();





// Entity Memory

add(

    memory:MemoryItem

):void {


    this.memories.push(

        memory

    );


}





remove(

    id:string

):void {


    this.memories =

        this.memories.filter(

            m =>

            m.id !== id

        );


}





all():MemoryItem[] {


    return [

        ...this.memories

    ];

}





findByEntity(

    entityId:string

):MemoryItem[] {


    return this.memories.filter(

        m =>

        m.entityId === entityId

    );


}





// Key Value Memory Bus Support

set(
    key:string | Record<string, unknown>,
    value?:unknown
):void {



    if(
        typeof key === "string"
    ){


        this.cache.set(
            key,
            value
        );


        return;

    }





    const id =

        key.id as string;



    if(id){

        this.cache.set(
            id,
            key
        );


    }



}





get<T = unknown>(

    key:string

):T | undefined {


    return this.cache.get(

        key

    ) as T | undefined;


}





has(

    key:string

):boolean {


    return this.cache.has(

        key

    );


}





delete(

    key:string

):boolean {


    return this.cache.delete(

        key

    );


}





clear():void {


    this.memories = [];


    this.cache.clear();


}


}





// Shared Memory Infrastructure

export const memoryStore =

new MemoryStore();