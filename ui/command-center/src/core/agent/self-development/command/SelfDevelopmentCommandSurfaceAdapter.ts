import type {

    SelfDevelopmentCommandContract

} from "./SelfDevelopmentCommandContract";


import {

    SelfDevelopmentCommandHandler

} from "./SelfDevelopmentCommandHandler";



export class SelfDevelopmentCommandSurfaceAdapter {



    private readonly handler:

        SelfDevelopmentCommandHandler;



    constructor(

        handler?:

            SelfDevelopmentCommandHandler

    ) {


        this.handler =

            handler ??

            new SelfDevelopmentCommandHandler();

    }



    dispatch(

        command:

            SelfDevelopmentCommandContract

    ): unknown {


        return this.handler.execute(

            command

        );

    }

}