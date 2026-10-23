
import type {
TempleIntelligenceState
}
from "./TempleIntelligenceState";


export class TempleDecisionEngine {


decide(
state:TempleIntelligenceState
){

if(
state.resonanceLevel > 0.8
){

return "AMPLIFY_PRESENCE";

}


if(
state.awarenessLevel < 0.3
){

return "ENTER_OBSERVATION";

}


return "MAINTAIN_STATE";


}


}

