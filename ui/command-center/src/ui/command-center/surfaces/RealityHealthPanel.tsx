interface RealityHealthPanelProps {


    status:
        string;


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


return (

<article
    className="reality-health-panel"
>


<h2>

    REALITY HEALTH

</h2>



<div>

    Status:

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