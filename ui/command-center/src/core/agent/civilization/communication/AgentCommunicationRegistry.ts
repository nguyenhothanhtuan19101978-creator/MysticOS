import type {

    AgentMessageContract

} from "./AgentMessageContract";



export class AgentCommunicationRegistry {



    private readonly messages:

        AgentMessageContract[] = [];



    record(

        message:

            AgentMessageContract

    ): AgentMessageContract {



        this.messages.push(

            message

        );



        return message;

    }



    history():

        AgentMessageContract[] {



        return [

            ...this.messages

        ];

    }



    findByReceiver(

        receiverId:

            string

    ):

        AgentMessageContract[] {



        return this.messages.filter(

            message =>

                message.receiverId === receiverId

        );

    }

}