import type {
CivilizationObservation
} from "./CivilizationObservation";


export class AutonomousLoopController {


observe(
observation:CivilizationObservation
){


return {

analysis:
`Observed ${observation.event}`,

next:
"evaluate"

};


}



decide(
analysis:any
){

return {

decision:
"apply improvement",

source:
analysis.analysis

};


}


}
