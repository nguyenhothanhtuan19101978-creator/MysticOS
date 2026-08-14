export class AssignmentRecommendationEngine {


recommend(

candidates:any[]

){


return candidates.sort(

(a,b)=>

b.score-a.score

)[0];


}


}

