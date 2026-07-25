// src/core/runtime/RuntimeAgentNetwork.ts


/**
 * Runtime Agent Network
 *
 * MCK-002.4.1
 *
 * Foundation for multi-agent collaboration.
 */



export type RuntimeAgentStatus =

    | "ONLINE"

    | "OFFLINE"

    | "BUSY";







export interface RuntimeAgent {


    id:string;


    name:string;


    capability:string[];


    status:RuntimeAgentStatus;


}







export interface RuntimeAgentMessage {


    id:string;


    from:string;


    to:string;


    type:string;


    payload:unknown;


    timestamp:number;


}







export class RuntimeAgentNetwork {



    private agents:
        RuntimeAgent[] =
        [];



    private messages:
        RuntimeAgentMessage[] =
        [];







    /**
     * Register agent
     */
    register(
        agent:RuntimeAgent
    ):RuntimeAgent {


        const exists =
            this.agents.find(

                item =>
                item.id === agent.id

            );


        if(!exists){

            this.agents.push(
                agent
            );

        }


        return agent;

    }







    /**
     * Remove agent
     */
    remove(
        agentId:string
    ):boolean {


        const before =
            this.agents.length;



        this.agents =
            this.agents.filter(

                agent =>
                agent.id !== agentId

            );



        return (
            this.agents.length
            <
            before
        );

    }







    /**
     * Find agent
     */
    find(
        agentId:string
    ):
    RuntimeAgent | undefined {


        return this.agents.find(

            agent =>
            agent.id === agentId

        );

    }







    /**
     * Find agents by capability
     */
    discover(
        capability:string
    ):
    RuntimeAgent[] {


        return this.agents.filter(

            agent =>
            agent.capability.includes(
                capability
            )

        );

    }







    /**
     * Send message
     */
    send(

        from:string,

        to:string,

        type:string,

        payload:unknown

    ):
    RuntimeAgentMessage {



        const message:
        RuntimeAgentMessage = {


            id:
                crypto.randomUUID(),


            from,


            to,


            type,


            payload,


            timestamp:
                Date.now()


        };



        this.messages.push(
            message
        );



        return message;

    }







    /**
     * Broadcast message
     */
    broadcast(

        from:string,

        type:string,

        payload:unknown

    ):
    RuntimeAgentMessage[] {



        const targets =
            this.agents.filter(

                agent =>
                agent.id !== from

            );



        return targets.map(

            agent =>
            this.send(

                from,

                agent.id,

                type,

                payload

            )

        );


    }







    /**
     * Messages
     */
    inbox(
        agentId:string
    ):
    RuntimeAgentMessage[] {


        return this.messages.filter(

            message =>
            message.to === agentId

        );

    }







    /**
     * Network status
     */
    status(){


        return {


            agents:
                this.agents.length,


            online:
                this.agents.filter(

                    agent =>
                    agent.status
                    ===
                    "ONLINE"

                ).length,


            messages:
                this.messages.length


        };

    }







    allAgents():
    RuntimeAgent[] {


        return [
            ...this.agents
        ];

    }


}







export const runtimeAgentNetwork =
    new RuntimeAgentNetwork();