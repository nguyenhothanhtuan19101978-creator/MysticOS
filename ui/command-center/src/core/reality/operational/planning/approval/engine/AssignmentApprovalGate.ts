export class AssignmentApprovalGate {


validate(

assignment:any

){


if(

assignment.conflicts?.length>0

){

return {

approved:false,

reason:"CONFLICT_EXISTS"

};


}


return {

approved:true

};


}


}

