/**
 * MysticOS Command History Panel
 *
 * MCK-UI-REALITY-009.3
 *
 * Visualization surface for
 * command feedback memory.
 */


import type {
    CommandHistoryItem
}
from "./CommandHistoryMapper";



interface Props {


    history:
        CommandHistoryItem[];

}





export function CommandHistoryPanel(

    {
        history
    }:
    Props

){


    return (

        <section>

            <h2>
                COMMAND HISTORY
            </h2>



            {
                history.length === 0

                ?

                (
                    <p>
                        No command activity
                    </p>
                )

                :

                (

                    <ul>

                    {
                        history.map(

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
                                        {item.message}
                                    </div>


                                    <small>
                                        {item.timestamp}
                                    </small>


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