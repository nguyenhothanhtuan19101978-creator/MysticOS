import type {

    MCKAgentSession

} from "./MCKAgentSessionContract";



export class MCKAgentSessionManager {


    private sessions:
        Map<string, MCKAgentSession> =
            new Map();



    create(

        founderIntent:
            string,

        mckId:
            string

    ):
        MCKAgentSession {


        const session: MCKAgentSession = {


            sessionId:

                `SESSION-${Date.now()}`,


            founderIntent,


            activeMCK:

                mckId,


            status:

                "CREATED",


            createdAt:

                Date.now(),


            updatedAt:

                Date.now()

        };



        this.sessions.set(

            session.sessionId,

            session

        );



        return session;

    }




    get(

        sessionId:
            string

    ) {


        return this.sessions.get(

            sessionId

        );

    }



    updateStatus(

        sessionId:
            string,

        status:
            MCKAgentSession["status"]

    ){


        const session =

            this.sessions.get(

                sessionId

            );



        if(session){


            session.status = status;


            session.updatedAt =
                Date.now();

        }


    }

}