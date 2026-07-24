// src/core/world-reaction/WorldStateUpdater.ts


export class WorldStateUpdater {



private state:

Record<string,unknown>

=

{};





update(

    key:string,

    value:unknown

){


    this.state[key] = value;


}





getState(){


    return this.state;


}



}