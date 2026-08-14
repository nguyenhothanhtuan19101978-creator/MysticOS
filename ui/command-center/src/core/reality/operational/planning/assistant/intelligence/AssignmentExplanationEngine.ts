export class AssignmentExplanationEngine {


explain(

assignment:any

){


return {


driverId:

assignment.driverId,


reasons:[

"AVAILABLE",

"ROUTE_HISTORY_MATCH"

]


};


}


}

