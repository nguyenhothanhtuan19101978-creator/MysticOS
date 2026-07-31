// src/core/runtime/RuntimeScheduler.ts


import {

    UpdateLoop

}

from "./UpdateLoop";





class RuntimeScheduler {



private loop:

UpdateLoop;



constructor(){


    this.loop =

        new UpdateLoop();


}





start(){

    this.loop.start();

}





update(
    delta:number
){

    this.loop.tick(
        delta
    );


}





stop(){

    this.loop.stop();

}



}





export const runtimeScheduler =

new RuntimeScheduler();
