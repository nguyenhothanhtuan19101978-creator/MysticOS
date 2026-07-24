import type {

    AgentMessage

}

from "./AgentMessage";





export class CommunicationChannel {



private messages:

AgentMessage[]

=

[];





send(

    message:AgentMessage

){


    this.messages.push(

        message

    );


}





receive(

    agentId:string

){


    return this.messages.filter(

        message =>

        message.to === agentId

    );


}





all(){

    return [

        ...this.messages

    ];

}



}