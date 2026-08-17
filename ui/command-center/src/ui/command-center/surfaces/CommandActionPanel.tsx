import {
    CommandRuntimeBridge
}
from "./CommandRuntimeBridge";


import type {
    CommandFeedback
}
from "./CommandFeedbackContract";



const bridge =
    new CommandRuntimeBridge();



interface CommandActionPanelProps {


    onCommandExecuted:
        (
            feedback: CommandFeedback
        ) => void;

}




export function CommandActionPanel(

{
    onCommandExecuted

}: CommandActionPanelProps

){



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

        "ACTIVATE CLICK",

        result

    );



    onCommandExecuted(

        result

    );


}




return (


<section

style={{

    position:"absolute",

    top:"200px",

    left:"200px",

    zIndex:99999,

    background:"red",

    color:"white",

    padding:"30px"

}}

>


<h2>

COMMAND ACTION

</h2>




<button

onClick={
    activateCommand
}


style={{

    background:"white",

    color:"black",

    padding:"10px"

}}

>

ACTIVATE RUNTIME CHECK

</button>



</section>


);


}