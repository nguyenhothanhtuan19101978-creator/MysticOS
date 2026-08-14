export class AssignmentRecommendationService {


generate(

data:any

){


return {


route:data.route,

recommendation:

data.candidates[0]


};


}


}

