export class AssignmentConflictEngine {


detect(

assignments:any[]

){


const vehicles=

assignments.map(

x=>x.vehicleId

);



return {


vehicleDuplicate:

vehicles.length !==

new Set(vehicles).size


};


}


}

