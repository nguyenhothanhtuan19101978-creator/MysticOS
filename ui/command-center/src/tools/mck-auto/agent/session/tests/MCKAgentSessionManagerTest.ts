import {

    MCKAgentSessionManager

} from "../MCKAgentSessionManager";



export class MCKAgentSessionManagerTest {


    run(){


        const manager =

            new MCKAgentSessionManager();



        const session =

            manager.create(

                "Continue MysticOS autonomous development",

                "MCK-AUTO-018.1"

            );



        manager.updateStatus(

            session.sessionId,

            "RUNNING"

        );



        const current =

            manager.get(

                session.sessionId

            );



        return {


            success:

                current?.status ===

                "RUNNING",


            sessionId:

                current?.sessionId

        };

    }

}