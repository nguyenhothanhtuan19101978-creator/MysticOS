// src/components/intelligence/decision/DecisionCard.tsx


export interface Decision {


    id:string;


    action:string;


    reason:string;


    confidence:number;


    status:
        | "pending"
        | "executing"
        | "completed"
        | "failed";


    timestamp:number;


}







interface Props {


    decision:Decision;


}







export function DecisionCard(

    {
        decision
    }:Props

){



    return (


        <article

            style={{

                border:
                "1px solid #444",

                padding:
                "12px",

                marginBottom:
                "10px",

                borderRadius:
                "10px",

                background:
                "#111",

                color:
                "#fff"

            }}

        >



            <h3>

                🤖 {decision.action}

            </h3>



            <p>

                Reason:

                {" "}

                {decision.reason}

            </p>



            <p>

                Confidence:

                {" "}

                {decision.confidence}%

            </p>



            <p>

                Status:

                {" "}

                {decision.status}

            </p>



        </article>


    );


}