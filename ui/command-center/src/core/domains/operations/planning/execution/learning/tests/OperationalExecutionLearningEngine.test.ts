import { ExecutionLearningRepository }
from "../ExecutionLearningRepository";


import { OperationalExecutionLearningEngine }
from "../OperationalExecutionLearningEngine";


export function OperationalExecutionLearningEngineTest(){


const repo =
new ExecutionLearningRepository();


const engine =
new OperationalExecutionLearningEngine(repo);



engine.learn({

id:"feedback-001",

auditId:"audit-001",

routeId:"route-001",

driverId:"driver-001",

outcome:"SUCCESS",

learning:"route completed normally",

timestamp:new Date().toISOString()

});



if(repo.all().length!==1){

throw new Error(
"Learning feedback failed"
);

}


return
"Operational Execution Learning PASS";


}
