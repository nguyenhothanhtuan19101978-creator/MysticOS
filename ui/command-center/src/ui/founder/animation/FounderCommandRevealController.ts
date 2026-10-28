import type {

    FounderCommandRevealState

}
from "./FounderCommandRevealContract";



export function nextRevealState(

    state: FounderCommandRevealState

): FounderCommandRevealState {


    switch(state){


        case "HIDDEN":

            return "REVEALING";



        case "REVEALING":

            return "VISIBLE";



        case "VISIBLE":

            return "CLOSING";



        case "CLOSING":

            return "HIDDEN";


        default:

            return "HIDDEN";

    }

}