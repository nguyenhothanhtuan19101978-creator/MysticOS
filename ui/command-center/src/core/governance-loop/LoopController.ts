// src/core/governance-loop/LoopController.ts


export class LoopController {



private running:boolean = false;





start(){


    this.running = true;


}





stop(){


    this.running = false;


}





isRunning(){

    return this.running;

}



}