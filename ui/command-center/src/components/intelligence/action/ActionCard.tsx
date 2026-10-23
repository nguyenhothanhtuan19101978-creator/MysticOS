// src/components/intelligence/action/ActionCard.tsx


export interface AutonomousAction {


    id:string;


    action:string;


    target:string;


    result:string;


    status:
        | "pending"
        | "running"
        | "completed"
        | "failed";


    timestamp:number;


}







interface Props {


    action:AutonomousAction;


}







export function ActionCard(

    {
        action
    }:Props

){


    return (


        <article


            style={{


                border:
                "1px solid #555",


                padding:
                "12px",


                marginBottom:
                "10px",


                borderRadius:
                "10px",


                background:
                "#101010",


                color:
                "#fff"


            }}


        >



            <h3>

                ⚙️ {action.action}

            </h3>



            <p>

                Target:

                {" "}

                {action.target}

            </p>



            <p>

                Result:

                {" "}

                {action.result}

            </p>



            <p>

                Status:

                {" "}

                {action.status}

            </p>



        </article>


    );


}