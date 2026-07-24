import {

    CommunicationChannel

}

from "./CommunicationChannel";



import type {

    AgentMessage

}

from "./AgentMessage";





export class MessageBus {



private channel:

CommunicationChannel;





constructor(){


    this.channel =

        new CommunicationChannel();


}





publish(

    message:AgentMessage

){


    this.channel.send(

        message

    );


}





subscribe(

    agentId:string

){


    return this.channel.receive(

        agentId

    );


}





}