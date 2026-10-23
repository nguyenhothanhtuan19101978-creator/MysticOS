import type {

    MemoryCommandContract

} from "./MemoryCommandContract";


import {

    MemoryCommandHandler

} from "./MemoryCommandHandler";



export class MemoryCommandSurfaceAdapter {



    private readonly handler:

        MemoryCommandHandler;



    constructor(

        handler?:

            MemoryCommandHandler

    ) {


        this.handler =

            handler ??

            new MemoryCommandHandler();

    }



    dispatch(

        command:

            MemoryCommandContract

    ): unknown {



        return this.handler.execute(

            command

        );

    }

}