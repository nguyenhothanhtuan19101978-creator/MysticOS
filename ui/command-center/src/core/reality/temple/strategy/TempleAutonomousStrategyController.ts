
import {
TempleAutonomousPlanner
}
from "./TempleAutonomousPlanner";


import {
TempleStrategyEvaluationEngine
}
from "./TempleStrategyEvaluationEngine";



export class TempleAutonomousStrategyController {



private planner:
TempleAutonomousPlanner;


private evaluator:
TempleStrategyEvaluationEngine;



constructor(){


this.planner =
new TempleAutonomousPlanner();


this.evaluator =
new TempleStrategyEvaluationEngine();


}



execute(
intent:any
){


const evaluation =
this.evaluator.evaluate(
intent
);



const plan =
this.planner.plan(
intent
);



return {


evaluation,


plan


};


}


}

