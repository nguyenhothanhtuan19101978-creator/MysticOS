// src/workspaces/founder/intelligence/cards/ActivityCard.tsx


import type {

    IntelligenceSnapshot

} from "../../../../core/intelligence";




interface Props {


    snapshot: IntelligenceSnapshot;


}




export default function ActivityCard({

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

                📊 Activity Intelligence

            </h3>




            <div

                className="
                    mt-3
                    space-y-2
                "

            >



                <p>

                    Total Activities:

                    {" "}

                    <strong>

                        {
                            snapshot.activity.total
                        }

                    </strong>

                </p>




                <p>

                    Recent Activities:

                    {" "}

                    <strong>

                        {
                            snapshot.activity.recent
                        }

                    </strong>

                </p>



            </div>



        </section>


    );

}