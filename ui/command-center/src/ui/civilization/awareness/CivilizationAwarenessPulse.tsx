// src/ui/civilization/awareness/CivilizationAwarenessPulse.tsx


import {
    IntelligenceHeartbeat
}
from "./IntelligenceHeartbeat";



export function CivilizationAwarenessPulse(){


    return (

        <section

            data-testid="civilization-awareness-pulse"

            className="civilization-awareness-pulse"

        >


            <div>

                ✨ Civilization Awareness Pulse

            </div>



            <IntelligenceHeartbeat

                level={1}

            />


        </section>

    );


}