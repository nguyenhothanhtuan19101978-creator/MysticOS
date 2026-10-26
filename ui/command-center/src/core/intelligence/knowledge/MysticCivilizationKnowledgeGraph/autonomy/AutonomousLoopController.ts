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
analysis:{ analysis: string }
){

return {

decision:
"apply improvement",

source:
analysis.analysis

};


}


}
