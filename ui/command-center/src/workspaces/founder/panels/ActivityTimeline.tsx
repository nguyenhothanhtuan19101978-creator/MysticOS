// src/workspaces/founder/panels/ActivityTimeline.tsx


import {

    activityTracker

} from "../../../core/operations";



export default function ActivityTimeline(){


    const activities =

        activityTracker.getRecent(10);




    return (

        <section

            className="
                rounded-lg
                border
                p-5
                space-y-3
            "

        >


            <h2

                className="
                    text-lg
                    font-semibold
                "

            >

                Activity Timeline

            </h2>



            {

                activities.length === 0 && (

                    <p

                        className="
                            text-sm
                            text-muted-foreground
                        "

                    >

                        No activity recorded.

                    </p>

                )

            }



            <div

                className="
                    space-y-2
                "

            >

                {

                    activities.map(

                        activity => (


                            <div

                                key={
                                    activity.id
                                }

                                className="
                                    rounded-md
                                    border
                                    p-3
                                "

                            >


                                <div

                                    className="
                                        font-medium
                                    "

                                >

                                    {
                                        activity.type
                                    }

                                </div>



                                <p

                                    className="
                                        text-sm
                                        text-muted-foreground
                                    "

                                >

                                    {
                                        activity.message
                                    }

                                </p>



                                <p

                                    className="
                                        text-xs
                                    "

                                >

                                    {
                                        activity.source
                                    }

                                    {" • "}

                                    {
                                        new Date(

                                            activity.timestamp

                                        ).toLocaleString()

                                    }

                                </p>


                            </div>


                        )

                    )

                }

            </div>


        </section>

    );

}