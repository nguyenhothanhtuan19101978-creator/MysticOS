import { OperationalPlanningLearningEngine }
from "../OperationalPlanningLearningEngine";


export function OperationalPlanningLearningEngineTest(){


const engine =
new OperationalPlanningLearningEngine();


const result =
engine.learn({

patterns:[]

});


if(result.length!==0){

throw new Error(
"Planning learning failed"
);

}


return
"Operational Planning Learning PASS";


}
