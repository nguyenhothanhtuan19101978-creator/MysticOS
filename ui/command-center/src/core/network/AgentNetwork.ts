import {

    MessageBus

}

from "./MessageBus";





export class AgentNetwork {



private bus:

MessageBus;





constructor(){


    this.bus =

        new MessageBus();


}





send(

    from:string,

    to:string,

    payload:unknown

){


    this.bus.publish({

        id:

        crypto.randomUUID(),


        from,


        to,


        type:

        "agent-message",


        payload,


        timestamp:

        Date.now()


    });


}





receive(

    agentId:string

){


    return this.bus.subscribe(

        agentId

    );


}



}