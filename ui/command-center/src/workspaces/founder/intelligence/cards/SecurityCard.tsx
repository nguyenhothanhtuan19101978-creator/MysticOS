// src/workspaces/founder/intelligence/cards/SecurityCard.tsx


import type {

    IntelligenceSnapshot

} from "../../../../core/intelligence";




interface Props {


    snapshot: IntelligenceSnapshot;


}




export default function SecurityCard({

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

                🔐 Security Intelligence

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

                        {
                            snapshot.security.status
                        }

                    </strong>

                </p>




                <p>

                    Security Events:

                    {" "}

                    <strong>

                        {
                            snapshot.security.events
                        }

                    </strong>

                </p>



            </div>



        </section>


    );

}