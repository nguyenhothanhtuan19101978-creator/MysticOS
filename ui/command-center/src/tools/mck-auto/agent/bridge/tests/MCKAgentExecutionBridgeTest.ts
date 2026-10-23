import {
    MCKAgentExecutionBridge
} from "../MCKAgentExecutionBridge";


export class MCKAgentExecutionBridgeTest {


    run(){


        const bridge =
            new MCKAgentExecutionBridge();



        const result =
            bridge.execute({

                sessionId:
                    "AUTO-SESSION-001",


                mckId:
                    "MCK-AUTO-016.2",


                step:
                    "EXECUTE_AGENT_BRIDGE",


                timestamp:
                    Date.now()

            });



        return {

            success:
                result.accepted &&
                result.executed,


            evidence:
                result.evidenceId

        };

    }

}