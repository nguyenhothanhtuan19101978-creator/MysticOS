import { OperationalScenarioEngine }
from "../OperationalScenarioEngine";


export function OperationalScenarioEngineTest(){


const engine =
new OperationalScenarioEngine();



const result =
engine.create(

"feedback-001",

"route-001"

);



if(
result.status!=="CREATED"
){

throw new Error(
"Scenario creation failed"
);

}


return
"Operational Scenario Engine PASS";


}
