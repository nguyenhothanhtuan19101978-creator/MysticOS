import {
 RouteAttendanceVerification
}
from "../model/RouteAttendanceVerification";


export class RouteAttendanceVerificationService {


verify(

record:RouteAttendanceVerification

){


if(

record.plannedDriverId ===

record.actualDriverId

){


return {

...record,

status:"MATCH"

};

}



return {

...record,

status:"CHANGED"

};


}



}

