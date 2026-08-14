export class DecisionAnalyzer {


analyze(

scenarios:any[]

){


return scenarios.sort(

(a,b)=>

b.score-a.score

)[0];


}


}

