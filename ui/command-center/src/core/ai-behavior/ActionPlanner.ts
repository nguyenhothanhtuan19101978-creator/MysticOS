// src/core/ai-behavior/ActionPlanner.ts


export interface Action {


    id:string;


    type:string;


    payload?:

        unknown;


}



export class ActionPlanner {



create(

    type:string,

    payload?:unknown

):Action{


    return {


        id:

        crypto.randomUUID(),


        type,


        payload


    };


}



}