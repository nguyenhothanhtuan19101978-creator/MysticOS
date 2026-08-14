export class ScenarioComparisonEngine {


compare(

a:any,

b:any

){


return {


preferred:

a.score>b.score

?

"A"

:

"B"


};


}


}

