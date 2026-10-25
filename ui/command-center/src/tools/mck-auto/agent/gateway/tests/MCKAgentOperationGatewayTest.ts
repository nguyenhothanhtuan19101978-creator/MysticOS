import {

    MCKAgentOperationGateway

} from "../MCKAgentOperationGateway";



export class MCKAgentOperationGatewayTest {



    run(){


        const gateway =

            new MCKAgentOperationGateway();



        const result =

            gateway.execute({

                mode:

                    "START",


                sessionId:

                    "SESSION-019",


                mckId:

                    "MCK-AUTO-019.5",


                timestamp:

                    Date.now()

            });




        return {


            success:

                result.success,


            state:

                result.state

        };

    }

}