// src/workspaces/founder/intelligence/cards/RuntimeCard.tsx


import type {

    IntelligenceSnapshot

} from "../../../../core/intelligence";




interface Props {


    snapshot: IntelligenceSnapshot;


}




export default function RuntimeCard({

    snapshot

}: Props){



    return (


        <section

            className="
                rounded-lg
                border
                p-5
            "

        >



            <h3

                className="
                    font-semibold
                "

            >

                ⚙ Runtime Intelligence

            </h3>




            <div

                className="
                    mt-3
                    space-y-2
                "

            >



                <p>

                    Status:

                    {" "}

                    <strong>

                        {snapshot.runtime.status}

                    </strong>

                </p>



                <p>

                    Active Commands:

                    {" "}

                    <strong>

                        {
                            snapshot.runtime.activeCommands
                        }

                    </strong>

                </p>



            </div>



        </section>


    );

}