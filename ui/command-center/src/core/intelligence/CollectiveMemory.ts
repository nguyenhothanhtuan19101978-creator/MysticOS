import {

    KnowledgeShare

}

from "./KnowledgeShare";





export interface CollectiveInput {
    topic: string;
    confidence?: number;
    value: unknown;
}

export class CollectiveMemory {



private knowledge:

KnowledgeShare;





constructor(){


    this.knowledge =

        new KnowledgeShare();


}





remember(

    data:CollectiveInput

){


    this.knowledge.publish({

        id:

        crypto.randomUUID(),


        source:

        "collective",


        topic:

        data.topic,


        confidence:

        data.confidence ?? 0.5,


        data:


        data.value,


        timestamp:

        Date.now()

    });


}





recall(

    topic:string

){


    return this.knowledge.query(

        topic

    );


}



}