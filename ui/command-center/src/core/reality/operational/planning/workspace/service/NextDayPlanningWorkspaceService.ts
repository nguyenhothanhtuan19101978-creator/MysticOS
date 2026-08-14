export class NextDayPlanningWorkspaceService {


load(

date:string

){


return {


date,

status:"REVIEWING"

};


}



approve(

workspace:any

){

return {


...workspace,

status:"APPROVED"

};


}


}

