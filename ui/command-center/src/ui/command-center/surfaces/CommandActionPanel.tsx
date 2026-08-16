import {
    CommandRuntimeBridge
}
from "./CommandRuntimeBridge";


const bridge =
    new CommandRuntimeBridge();



export function CommandActionPanel(){



function activateCommand(){


    const result =
        bridge.execute({

            id:
                crypto.randomUUID(),


            action:
                "RUNTIME_HEALTH_CHECK",


            source:
                "COMMAND_SURFACE",


            createdAt:
                Date.now()

        });



    console.log(
        "COMMAND RESULT",
        result
    );


}



return (

<section>


<h2>

COMMAND ACTION

</h2>



<button

onClick={
    activateCommand
}

>

ACTIVATE RUNTIME CHECK

</button>


</section>

);


}