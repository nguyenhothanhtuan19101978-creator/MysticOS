import type {

    AgentCouncilCommandContract

} from "./AgentCouncilCommandContract";


import {

    AgentCouncilCommandHandler

} from "./AgentCouncilCommandHandler";



export class AgentCouncilSurfaceAdapter {



    private readonly handler:

        AgentCouncilCommandHandler;



    constructor(

        handler?:

            AgentCouncilCommandHandler

    ) {


        this.handler =

            handler ??

            new AgentCouncilCommandHandler();

    }



    dispatch(

        command:

            AgentCouncilCommandContract

    ): unknown {



        return this.handler.execute(

            command

        );

    }

}
