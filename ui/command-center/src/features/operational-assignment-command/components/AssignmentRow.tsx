import type { OperationalAssignmentViewModel
}
from "../contracts/OperationalAssignmentViewModel";


import { AssignmentStatusBadge
 } from "./AssignmentStatusBadge";


interface Props {

  assignment:
    OperationalAssignmentViewModel;

}


export function AssignmentRow(
{
 assignment
}: Props
){

 return (

  <div>

    <strong>
      {assignment.journey}
    </strong>


    <span>
      {assignment.owner}
    </span>


    <span>
      {assignment.route}
    </span>


    <AssignmentStatusBadge
      status={assignment.status}
    />


    <span>
      Evidence:
      {assignment.evidenceCount}
    </span>


  </div>

 );

}


