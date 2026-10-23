import type {

    GovernanceCommandContract

} from "./GovernanceCommandContract";


import {

    GovernanceCommandHandler

} from "./GovernanceCommandHandler";



export class GovernanceCommandSurfaceAdapter {



    private readonly handler:

        GovernanceCommandHandler;



    constructor(

        handler?:

            GovernanceCommandHandler

    ) {

        this.handler =

            handler ??

            new GovernanceCommandHandler();

    }



    dispatch(

        command:

            GovernanceCommandContract

    ): unknown {


        return this.handler.execute(

            command

        );

    }

}