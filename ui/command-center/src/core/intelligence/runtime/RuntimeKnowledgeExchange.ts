// src/core/runtime/RuntimeKnowledgeExchange.ts


/**
 * Runtime Knowledge Exchange
 *
 * MCK-002.4.2
 *
 * Enables knowledge sharing between agents.
 */



export type KnowledgeType =

    | "EXPERIENCE"

    | "RULE"

    | "PATTERN"

    | "INSIGHT"

    | "MEMORY";







export interface RuntimeKnowledge {



    id:string;


    sourceAgent:string;


    type:KnowledgeType;


    title:string;


    content:unknown;


    version:number;


    timestamp:number;


}







export interface KnowledgeTransfer {



    id:string;


    from:string;


    to:string;


    knowledgeId:string;


    timestamp:number;


}







export class RuntimeKnowledgeExchange {



    private knowledge:
        RuntimeKnowledge[] =
        [];



    private transfers:
        KnowledgeTransfer[] =
        [];







    /**
     * Publish knowledge
     */
    publish(

        sourceAgent:string,

        type:KnowledgeType,

        title:string,

        content:unknown

    ):
    RuntimeKnowledge {



        const item:
        RuntimeKnowledge = {



            id:
                crypto.randomUUID(),



            sourceAgent,



            type,



            title,



            content,



            version:
                1,



            timestamp:
                Date.now()



        };



        this.knowledge.push(
            item
        );



        return item;

    }







    /**
     * Share knowledge
     */
    share(

        knowledgeId:string,

        from:string,

        to:string

    ):
    KnowledgeTransfer | undefined {



        const knowledge =
            this.find(
                knowledgeId
            );



        if(!knowledge){

            return undefined;

        }



        const transfer:
        KnowledgeTransfer = {



            id:
                crypto.randomUUID(),



            from,



            to,



            knowledgeId,



            timestamp:
                Date.now()



        };



        this.transfers.push(
            transfer
        );



        return transfer;

    }







    /**
     * Discover knowledge
     */
    search(

        keyword:string

    ):
    RuntimeKnowledge[] {



        return this.knowledge.filter(

            item =>

            item.title
            .toLowerCase()
            .includes(

                keyword
                .toLowerCase()

            )

        );

    }







    /**
     * Find knowledge
     */
    find(

        id:string

    ):
    RuntimeKnowledge | undefined {



        return this.knowledge.find(

            item =>

            item.id === id

        );

    }







    /**
     * Agent knowledge
     */
    byAgent(

        agentId:string

    ):
    RuntimeKnowledge[] {



        return this.knowledge.filter(

            item =>

            item.sourceAgent
            ===
            agentId

        );

    }







    /**
     * Update knowledge version
     */
    update(

        id:string,

        content:unknown

    ):
    RuntimeKnowledge | undefined {



        const item =
            this.find(
                id
            );



        if(!item){

            return undefined;

        }



        item.content =
            content;



        item.version++;



        item.timestamp =
            Date.now();



        return item;

    }







    /**
     * Transfer history
     */
    history():
    KnowledgeTransfer[] {



        return [

            ...this.transfers

        ];

    }







    /**
     * Statistics
     */
    status(){



        return {


            knowledge:

                this.knowledge.length,


            transfers:

                this.transfers.length,


            agents:

                new Set(

                    this.knowledge.map(

                        item =>
                        item.sourceAgent

                    )

                ).size


        };


    }







    all():

    RuntimeKnowledge[] {


        return [

            ...this.knowledge

        ];

    }



}







export const runtimeKnowledgeExchange =
    new RuntimeKnowledgeExchange();