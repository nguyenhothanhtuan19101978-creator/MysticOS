import {
EvolutionHorizonNode
}
from "./EvolutionHorizonNode";


export function CivilizationEvolutionTimeline(){


    return (

        <section

            data-testid="civilization-evolution-timeline"

            className="civilization-evolution-timeline"

        >

            <div className="timeline-past">
                â— Past
            </div>


            <div className="timeline-present">
                â— Present
            </div>


            <EvolutionHorizonNode />


            <div className="timeline-future">
                Future â–·
            </div>


        </section>

    );


}
