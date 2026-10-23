import {
    mapRealityHealthVisual
}
from "./RealityHealthVisualContract";



interface RealityHealthPanelProps {


    status:
        "HEALTHY"
        |
        "WARNING"
        |
        "CRITICAL"
        |
        unknown;



    label:
        string;



    message:
        string;

}




export function RealityHealthPanel(

{
    status,
    label,
    message

}: RealityHealthPanelProps

){



    const safeStatus =

        typeof status === "string"

        &&

        (
            status === "HEALTHY"
            ||
            status === "WARNING"
            ||
            status === "CRITICAL"
        )

        ?

        status

        :

        "WARNING";




    const visual =
        mapRealityHealthVisual(
            safeStatus
        );




    return (

        <article

            className={
                visual.className
            }

        >


            <header>


                <span>

                    {visual.icon}

                </span>



                <h2>

                    REALITY HEALTH

                </h2>


            </header>




            <div>

                <strong>

                    {safeStatus}

                </strong>

            </div>




            <div>

                {label}

            </div>




            <p>

                {message}

            </p>



        </article>

    );

}