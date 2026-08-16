import type {

TempleVisualFeedback

}

from "./TempleVisualFeedbackContract";



class TempleInteractionVisualFeedbackBinding {



bind(

surfaceId:string,

interactionState:string

):

TempleVisualFeedback {



switch(interactionState){


case "FOCUS":

return {

surfaceId,

state:"FOCUS",

glow:true

};



case "ACTIVE":

return {

surfaceId,

state:"ACTIVE",

glow:true

};



default:

return {

surfaceId,

state:"IDLE",

glow:false

};


}



}



}



export const templeInteractionVisualFeedbackBinding =

new TempleInteractionVisualFeedbackBinding();
