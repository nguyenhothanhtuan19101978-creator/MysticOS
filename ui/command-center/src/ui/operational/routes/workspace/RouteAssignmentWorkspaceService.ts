import {
 RouteAssignmentWorkspace
}
from "../workspace/RouteAssignmentWorkspace";


export class RouteAssignmentWorkspaceService {


open(

route:RouteAssignmentWorkspace

){

 return {

  route,

  attendanceVisible:true

 };

}



changeDriver(

workspace:RouteAssignmentWorkspace,

driverId:string

){

 return {

  ...workspace,

  assignedDriver:driverId,

  assignmentStatus:"CHANGED"

 };

}


}

