/**
 * MCK-CONSCIOUSNESS-127.33
 *
 * THÁNH ĐIỆN Aura Visual Intelligence Surface
 */


import type {
    ThanhDienAuraVisualState
}
from "./ThanhDienAuraVisualState";



export interface ThanhDienAuraVisualIntelligenceSurfaceProps {

    readonly aura:
        ThanhDienAuraVisualState;

}



export function ThanhDienAuraVisualIntelligenceSurface(
{
    aura
}:ThanhDienAuraVisualIntelligenceSurfaceProps
){


    return (

        <div
            data-testid="thanh-dien-aura-visual-intelligence"
            className="thanh-dien-aura-visual-intelligence"
        >

            <div>

                THÁNH ĐIỆN Aura

            </div>


            <div>

                Visual State:
                {" "}
                {aura.intensity}

            </div>


            <div>

                Evolution:
                {" "}
                {aura.evolutionStage}

            </div>


        </div>

    );

}