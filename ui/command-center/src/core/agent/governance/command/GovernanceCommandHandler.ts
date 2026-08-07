import type {

    GovernanceCommandContract

} from "./GovernanceCommandContract";


import {

    AutonomousAuthorityRegistry

} from "../AutonomousAuthorityRegistry";



export class GovernanceCommandHandler {



    private readonly registry:

        AutonomousAuthorityRegistry;



    constructor(

        registry?:

            AutonomousAuthorityRegistry

    ) {

        this.registry =

            registry ??

            new AutonomousAuthorityRegistry();

    }



    execute(

        command:

            GovernanceCommandContract

    ): unknown {



        switch(command.type) {


            case "STATUS":

                return {


                    status:

                        "ACTIVE"

                };



            case "PERMISSIONS":


                return this.registry.get(

                    command.agentId ?? ""

                );



            case "AUDIT":


                return {


                    records:

                        this.registry.list(),


                    timestamp:

                        Date.now()

                };



            default:

                return null;

        }

    }

}