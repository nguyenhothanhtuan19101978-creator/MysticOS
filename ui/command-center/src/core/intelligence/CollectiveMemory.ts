import {

    KnowledgeShare

}

from "./KnowledgeShare";





export class CollectiveMemory {



private knowledge:

KnowledgeShare;





constructor(){


    this.knowledge =

        new KnowledgeShare();


}





remember(

    data:any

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