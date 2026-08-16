/**
 * MysticOS Command Evidence Timeline Panel
 *
 * MCK-UI-REALITY-009.4
 *
 * Visual evidence stream for
 * command runtime feedback.
 */


import type {
    CommandEvidenceItem
}
from "./CommandEvidenceMapper";



interface Props {


    evidence:
        CommandEvidenceItem[];

}





export function CommandEvidenceTimelinePanel(

    {
        evidence
    }:
    Props

){


    return (

        <section
            className="command-evidence-timeline"
        >


            <h2>
                COMMAND EVIDENCE TIMELINE
            </h2>



            {
                evidence.length === 0

                ?

                (
                    <p>
                        No evidence recorded
                    </p>
                )


                :

                (

                    <ol>

                    {

                        evidence.map(

                            item => (

                                <li
                                    key={
                                        item.id
                                    }
                                >

                                    <strong>
                                        {item.action}
                                    </strong>


                                    <div>
                                        Status:
                                        {" "}
                                        {item.status}
                                    </div>


                                    <div>
                                        Source:
                                        {" "}
                                        {item.source}
                                    </div>


                                    <div>
                                        {item.message}
                                    </div>


                                    <small>
                                        {item.timestamp}
                                    </small>


                                </li>

                            )

                        )

                    }

                    </ol>

                )

            }


        </section>

    );

}