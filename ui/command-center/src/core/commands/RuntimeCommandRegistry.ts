// src/core/commands/RuntimeCommandRegistry.ts


export type RuntimeHandler = (

    payload?: unknown

) => void;



class RuntimeCommandRegistry {


    private handlers:

    Map<string, RuntimeHandler>

    = new Map();



    register(

        id:string,

        handler:RuntimeHandler

    ){


        this.handlers.set(

            id,

            handler

        );


    }



    execute(

        id:string,

        payload?:unknown

    ){


        const handler =

        this.handlers.get(

            id

        );



        if(!handler){

            return false;

        }



        handler(

            payload

        );



        return true;


    }



    has(

        id:string

    ){


        return this.handlers.has(

            id

        );


    }



}



export const runtimeCommandRegistry =

new RuntimeCommandRegistry();