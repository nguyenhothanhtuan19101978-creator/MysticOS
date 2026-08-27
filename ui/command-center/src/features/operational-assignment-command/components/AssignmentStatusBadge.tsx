interface Props {

  status:
    | "PLANNED"
    | "ACTIVE"
    | "COMPLETED"
    | "CANCELLED";

}


export function AssignmentStatusBadge(
{
  status
}: Props
){

  return (

    <span>
      {status}
    </span>

  );

}

