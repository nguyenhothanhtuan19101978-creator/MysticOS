import type {

    AgentMessageContract

} from "./AgentMessageContract";



export class AgentCommunicationProtocol {



    send(

        message:

            AgentMessageContract

    ): AgentMessageContract {



        return {


            ...message,


            trace: [

                ...message.trace,

                "Message dispatched"

            ]

        };

    }



    acknowledge(

        message:

            AgentMessageContract

    ): AgentMessageContract {



        return {


            ...message,


            trace: [

                ...message.trace,

                "Message acknowledged"

            ]

        };

    }

}