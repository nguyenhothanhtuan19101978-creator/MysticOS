
import type {
TempleStrategyIntent
}
from "./TempleStrategyIntent";


export class TempleStrategyEvaluationEngine {



evaluate(
intent:TempleStrategyIntent
){


return {


intent,


score:
Math.min(
intent.priority / 100,
1
),


timestamp:
Date.now()


};


}


}

