import type { CollectiveInput } from "./CollectiveMemory";
import {

    CollectiveMemory

}

from "./CollectiveMemory";





export class CollectiveEngine {



private memory:

CollectiveMemory;





constructor(){


    this.memory =

        new CollectiveMemory();


}





learn(

    input:CollectiveInput

){


    this.memory.remember(

        input

    );


}





think(

    topic:string

){


    const signals =

        this.memory.recall(

            topic

        );





    return {


        topic,


        count:

        signals.length,



        signals



    };


}



}