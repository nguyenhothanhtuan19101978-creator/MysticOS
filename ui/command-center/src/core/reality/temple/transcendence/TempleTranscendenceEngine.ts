
import type {
TempleEvolutionCycle
}
from "./TempleEvolutionCycle";


export class TempleTranscendenceEngine {



evaluate(
cycle:TempleEvolutionCycle
){


if(
cycle.growth >= 0.95
){

return "TRANSCENDING";

}


return "EVOLVING";


}


}

