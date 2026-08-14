export class ScenarioEvaluationEngine {


evaluate(

results:any[]

){


return results.sort(

(a,b)=>

b.score-a.score

)[0];


}


}

