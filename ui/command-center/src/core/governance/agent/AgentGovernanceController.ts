/**
 * MysticOS Agent Governance Controller
 *
 * MCK-003.GOV.SEC.6.1
 *
 * Purpose:
 * - Control AI Agent permissions
 * - Validate agent actions
 * - Record governance decisions
 */


import type {
    AgentPermission
}
from "./AgentPermission";


import type {
    AgentAudit
}
from "./AgentAudit";






export class AgentGovernanceController {



    private permissions:
        Map<string,AgentPermission[]>
        =
        new Map();



    private audits:
        AgentAudit[] = [];







    grantPermission(

        agentId:string,

        permission:AgentPermission

    ){


        const current =

            this.permissions.get(
                agentId
            )
            ??
            [];





        if(
            !current.includes(permission)
        ){

            current.push(
                permission
            );

        }



        this.permissions.set(

            agentId,

            current

        );


    }







    authorize(

        agentId:string,

        action:AgentPermission

    ):boolean {



        const allowed =

            this.permissions

            .get(agentId)

            ?.includes(action)

            ??
            false;





        this.audit(

            agentId,

            action,

            allowed

        );





        return allowed;


    }








    getPermissions(

        agentId:string

    ){


        return (

            this.permissions.get(agentId)

            ??
            
            []

        );


    }








    getAudit(){


        return [

            ...this.audits

        ];


    }








    private audit(

        agentId:string,

        action:string,

        approved:boolean

    ){


        this.audits.push(

        {


            id:

                "agent-audit-"

                +

                Date.now(),


            agentId,


            action,


            approved,


            timestamp:

                Date.now()


        }

        );


    }


}