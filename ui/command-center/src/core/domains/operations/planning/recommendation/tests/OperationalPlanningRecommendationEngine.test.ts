import { OperationalPlanningRecommendationEngine }
from "../OperationalPlanningRecommendationEngine";


export function OperationalPlanningRecommendationEngineTest(){


const engine =
new OperationalPlanningRecommendationEngine();


const result =
engine.recommend({

insights:[]

});


if(result.length!==0){

throw new Error(
"Recommendation failed"
);

}


return
"Operational Planning Recommendation PASS";


}
