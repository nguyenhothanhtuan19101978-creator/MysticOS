
import type {
TempleIntelligenceCommand
}
from "./TempleIntelligenceCommand";


export class TempleCommandDecisionEngine {



decide(
command:TempleIntelligenceCommand
){


return {


command,


approved:
command.priority > 0,


timestamp:
Date.now()


};


}


}

