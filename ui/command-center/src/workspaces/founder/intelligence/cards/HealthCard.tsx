// src/workspaces/founder/intelligence/cards/HealthCard.tsx


import type {

    IntelligenceSnapshot

} from "../../../../core/intelligence";




interface Props {


    snapshot: IntelligenceSnapshot;


}




export default function HealthCard({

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

                🧠 Health Intelligence

            </h3>



            <p

                className="
                    text-3xl
                    font-bold
                    mt-3
                "

            >

                {snapshot.healthScore}%

            </p>



            <p

                className="
                    text-sm
                    text-muted-foreground
                "

            >

                System health score

            </p>


        </section>


    );

}