import type {

    FounderCommandVisibility

}
from "../commands/FounderCommandContract";



export function revealFounderCommands(

    current: FounderCommandVisibility

): FounderCommandVisibility {


    if(

        current === "HIDDEN"

    ){

        return "REVEALED";

    }


    return current;

}