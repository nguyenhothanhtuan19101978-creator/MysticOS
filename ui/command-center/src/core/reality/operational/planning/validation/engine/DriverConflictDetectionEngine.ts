export class DriverConflictDetectionEngine {


check(

assignments:any[]

){


const drivers=

assignments.map(

x=>x.driverId

);



return {

duplicated:

drivers.length !==

new Set(drivers).size


};


}


}

