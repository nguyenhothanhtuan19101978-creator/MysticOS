interface PresencePanelProps {

    presence: string[];

}



export function PresencePanel(
{
    presence

}: PresencePanelProps) {


    return (

        <article
            className="reality-panel"
        >

            <h2>
                LIVING PRESENCE
            </h2>


            <ul>

                {
                    presence.map(
                        item => (

                            <li
                                key={item}
                            >
                                {item}
                            </li>

                        )
                    )
                }

            </ul>


        </article>

    );

}