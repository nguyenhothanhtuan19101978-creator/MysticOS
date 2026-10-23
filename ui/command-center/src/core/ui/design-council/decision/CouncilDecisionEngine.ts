export class CouncilDecisionEngine {


decide(reviews:any[]){


const confidence =
reviews.reduce(

(sum,r)=>sum+r.confidence,

0

)
/
reviews.length;



return {

decision:

confidence > 0.8
?
"APPROVE"
:
"REVISE",


confidence

};


}


}
