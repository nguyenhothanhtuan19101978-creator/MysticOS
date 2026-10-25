/**
 * MysticOS Command Intelligence Panel
 *
 * MCK-UI-REALITY-010.1
 *
 * Boundary:
 *
 * CommandInsight[]
 *        ↓
 * Intelligence Visualization
 *
 *
 * Responsibilities:
 * - display autonomous insights
 * - visualize intelligence level
 * - show recommendation
 *
 *
 * MUST NOT contain:
 * - command execution
 * - runtime mutation
 * - governance decision
 */



import type {

    CommandInsight

}

from "./CommandIntelligenceContract";






interface Props {


    insights:

        CommandInsight[];


}







export function CommandIntelligencePanel(

    {

        insights

    }:

    Props

){



    return (

        <section

            className="command-intelligence-panel"

        >



            <header>


                <h2>

                    AUTONOMOUS COMMAND INTELLIGENCE

                </h2>



                <p>

                    Runtime observation and intelligence insights

                </p>


            </header>







            {

                insights.length === 0

                ?

                (

                    <div>

                        No intelligence observations

                    </div>

                )

                :

                (

                    <div

                        className="command-intelligence-list"

                    >



                        {

                            insights.map(

                                insight => (



                                    <article

                                        key={
                                            insight.id
                                        }

                                        className={
                                            `intelligence-item ${insight.level.toLowerCase()}`
                                        }

                                    >



                                        <div>

                                            <strong>

                                                {insight.title}

                                            </strong>


                                        </div>







                                        <div>

                                            LEVEL:

                                            {" "}

                                            {insight.level}


                                        </div>







                                        <p>

                                            {insight.message}

                                        </p>








                                        {

                                            insight.recommendation

                                            &&

                                            (

                                                <p>


                                                    <strong>

                                                        Recommendation:

                                                    </strong>


                                                    {" "}

                                                    {

                                                        insight.recommendation

                                                    }


                                                </p>

                                            )

                                        }








                                        <small>

                                            {

                                                new Date(

                                                    insight.createdAt

                                                )

                                                .toLocaleString()

                                            }

                                        </small>





                                    </article>



                                )

                            )

                        }



                    </div>

                )

            }



        </section>

    );


}