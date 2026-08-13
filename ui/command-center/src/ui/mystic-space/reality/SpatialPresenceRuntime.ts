export type PresenceLevel =

    | "dormant"

    | "awakening"

    | "active"

    | "transcendent";




export interface SpatialPresenceState {


level:PresenceLevel;


intensity:number;


pulse:number;



}



export const defaultPresenceState:

SpatialPresenceState = {


level:"awakening",


intensity:0.8,


pulse:1



};



export class SpatialPresenceRuntime {



private state:

SpatialPresenceState;



constructor(){

this.state =

defaultPresenceState;

}



getState(){

return this.state;

}



pulse(

value:number

){


this.state = {


...this.state,


pulse:value



};


}



}



export const spatialPresenceRuntime =

new SpatialPresenceRuntime();

