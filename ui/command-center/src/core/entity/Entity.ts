// src/core/entity/Entity.ts


export interface Entity {


    id:string;


    type:string;


    name:string;


    active:boolean;


    components:string[];


    metadata?:

        Record<string,unknown>;


}