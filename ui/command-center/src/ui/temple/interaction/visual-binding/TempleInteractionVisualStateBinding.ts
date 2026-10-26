import type {

TempleInteractionVisualState,

TempleShellVisualState,

TempleVisualBinding

}

from "./TempleInteractionVisualStateBindingContract";



class TempleInteractionVisualStateBinding {



bind(

state:
TempleInteractionVisualState

):

TempleVisualBinding {



let shellState:
TempleShellVisualState;



switch(state){


case "FOCUS":

shellState="FOCUS";

break;



case "ACTIVE":

shellState="ACTIVE";

break;



case "SELECTED":

shellState="ACTIVE";

break;



case "IDLE":

shellState="IDLE";

break;

default:

shellState="IDLE";

break;


}



return {


interactionState:

state,


shellState


};



}



}



export const templeInteractionVisualStateBinding =

new TempleInteractionVisualStateBinding();
