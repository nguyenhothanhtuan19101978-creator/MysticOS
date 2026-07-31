// src/core/runtime/UpdateLoop.ts


import {

    EntityProcessor

}

from "./EntityProcessor";





export class UpdateLoop {




private running=false;


private processor:

EntityProcessor;




constructor(){


    this.processor =

        new EntityProcessor();


}





start(){


    if(this.running)

        return;



    this.running=true;



    console.log(

        "âš™ Runtime Loop Started"

    );



}





tick(
    delta:number
){


    if(!this.running)

        return;



    this.processor.update(
        delta
    );


}





stop(){


    this.running=false;



    console.log(

        "â¹ Runtime Loop Stopped"

    );


}





}
