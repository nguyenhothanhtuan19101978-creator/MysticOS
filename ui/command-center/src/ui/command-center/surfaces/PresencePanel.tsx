/**
 * MysticOS Presence Panel
 *
 * Visualization only
 *
 * MUST NOT contain:
 * - runtime execution
 * - persistence
 * - decision logic
 */


interface PresencePanelProps {


    presence:
        unknown;


}




export function PresencePanel(

    {
        presence

    }:
    PresencePanelProps

) {


    const active =
        (presence as any)?.active === true;



    return (

        <article

            className="reality-panel"

        >



            <h2>

                LIVING PRESENCE

            </h2>




            <div>

                Status:

                <strong>

                    {
                        active
                            ?
                        "ACTIVE"
                            :
                        "INACTIVE"
                    }

                </strong>

            </div>




        </article>

    );

}