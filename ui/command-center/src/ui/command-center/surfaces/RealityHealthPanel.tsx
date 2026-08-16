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
        "CRITICAL";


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

}:RealityHealthPanelProps

){



const visual =
    mapRealityHealthVisual(
        status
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

        {status}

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