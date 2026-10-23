import type {
    ConstitutionDecisionView
}
from "./ConstitutionDecisionContract";



interface Props {

    decision:
        ConstitutionDecisionView[];

}




export function ConstitutionDecisionPanel(

    {
        decision
    }:
    Props

){


    return (

        <section>


            <h2>
                CONSTITUTION DECISION
            </h2>



            {
                decision.map(

                    item => (

                        <article
                            key={
                                item.id
                            }
                        >


                            <strong>

                                {item.operation}

                            </strong>



                            <div>

                                STATUS:
                                {" "}
                                {item.status}

                            </div>



                            <div>

                                REASON:
                                {" "}
                                {item.reason}

                            </div>



                        </article>

                    )

                )
            }


        </section>

    );

}