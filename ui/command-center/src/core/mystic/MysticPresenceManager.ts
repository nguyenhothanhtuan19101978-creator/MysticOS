import type {

    MysticPresence,

    MysticPresenceState

}
from "./MysticPresenceTypes";





export class MysticPresenceManager {



    private presence:

        MysticPresence | null = null;





    create(

        identityId:string,

        context:string

    ):MysticPresence {



        this.presence = {


            id:

                crypto.randomUUID(),


            identityId,


            state:

                "DORMANT",


            currentContext:

                context,


            activatedAt:

                Date.now()


        };


        return this.presence;


    }





    activate():

        MysticPresence | null {



        if (!this.presence) {

            return null;

        }


        this.presence.state =

            "AWAKE";


        return this.presence;


    }





    updateState(

        state:MysticPresenceState

    ):

        MysticPresence | null {



        if (!this.presence) {

            return null;

        }


        this.presence.state = state;


        return this.presence;


    }





    getCurrent():

        MysticPresence | null {


        return this.presence;


    }


}





export const mysticPresenceManager =

    new MysticPresenceManager();
