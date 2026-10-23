import type {

    AgentRoleContract

} from "./AgentRoleContract";



export class AgentRoleRegistry {



    private readonly roles:

        Map<string, AgentRoleContract> =

            new Map();



    register(

        role:

            AgentRoleContract

    ): AgentRoleContract {



        this.roles.set(

            role.roleId,

            role

        );



        return role;

    }



    get(

        roleId:

            string

    ):

        AgentRoleContract | undefined {



        return this.roles.get(

            roleId

        );

    }



    hasRole(

        roleId:

            string

    ):

        boolean {



        return this.roles.has(

            roleId

        );

    }



    list():

        AgentRoleContract[] {



        return Array.from(

            this.roles.values()

        );

    }



    count():

        number {



        return this.roles.size;

    }

}