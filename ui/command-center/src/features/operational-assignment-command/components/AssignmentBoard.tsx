import type { OperationalAssignment
}
from "../../../core/operation/assignment/OperationalAssignment";


interface Props {
    assignments: OperationalAssignment[];
}


export function AssignmentBoard(
{
    assignments
}: Props
) {

    return (
        <section>

            <h2>
                Operational Assignment Board
            </h2>

            {assignments.map(
                (
                    item: OperationalAssignment
                ) => (

                    <div key={item.id}>

                        <strong>
                            {item.journey}
                        </strong>

                        <span>
                            {item.owner}
                        </span>

                        <span>
                            {item.status}
                        </span>

                    </div>

                )
            )}

        </section>
    );

}

