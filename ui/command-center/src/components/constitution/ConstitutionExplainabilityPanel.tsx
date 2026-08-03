/**
 * MysticOS Constitution Explainability Panel v1.0
 *
 * Role:
 * - Display reasoning explanation
 * - Show evidence trace
 * - Read-only intelligence surface
 *
 * Boundary:
 * - Explain only
 * - No execution authority
 */


export interface ConstitutionExplanationData {


    summary:string;


    evidence:string[];


    confidence:number;


    governance:string;


    readonly:boolean;


}





interface ConstitutionExplainabilityPanelProps {


    explanation:

        ConstitutionExplanationData;


}







export function ConstitutionExplainabilityPanel(

    {

        explanation

    }:

    ConstitutionExplainabilityPanelProps

){



    return (

        <section>


            <h2>

                Constitution Explainability

            </h2>




            <div>


                Summary:

                {" "}

                {explanation.summary}


            </div>





            <div>


                Evidence:


                <ul>


                    {

                        explanation.evidence.map(

                            (

                                item,

                                index

                            ) => (


                                <li

                                    key={index}

                                >

                                    {item}

                                </li>


                            )

                        )

                    }


                </ul>


            </div>





            <div>


                Confidence:

                {" "}

                {explanation.confidence}


            </div>





            <div>


                Governance:

                {" "}

                {explanation.governance}


            </div>





            <div>


                Mode:

                {" "}

                {

                    explanation.readonly

                    ?

                    "READ ONLY"

                    :

                    "UNKNOWN"

                }


            </div>



        </section>

    );

}