/**
 * MysticOS Governance Evidence Panel
 *
 * MCK-UI-REALITY-009.5
 *
 * Visualization boundary for
 * governance evidence.
 */


import type {
    GovernanceEvidence
}
from "./GovernanceEvidenceContract";



interface Props {


    evidence:
        GovernanceEvidence[];

}





export function GovernanceEvidencePanel(

    {
        evidence
    }:
    Props

){


    return (

        <section>


            <h2>
                GOVERNANCE EVIDENCE
            </h2>



            {
                evidence.length === 0

                ?

                (
                    <p>
                        No governance evidence
                    </p>
                )

                :

                (

                    <ul>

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
                                        {item.explanation}
                                    </div>


                                </li>

                            )

                        )

                    }

                    </ul>

                )

            }


        </section>

    );

}