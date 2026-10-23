/**
 * MCK-CONSCIOUSNESS-127.32
 *
 * THÁNH ĐIỆN Consciousness Aura Surface
 *
 * Responsibility:
 * Render consciousness aura.
 */


import {
    createThanhDienConsciousnessAura
}
from "./ThanhDienConsciousnessAura";



interface Props {

    readonly intensity:number;

}



export function ThanhDienConsciousnessAuraSurface(
{
    intensity
}:Props
){


    const aura =
        createThanhDienConsciousnessAura(
            intensity
        );



    return (

        <div

            data-testid="thanh-dien-consciousness-aura"

            className="thanh-dien-consciousness-aura"

        >

            <h3>
                {aura.identityLabel}
            </h3>


            <p>
                {aura.consciousnessState}
            </p>


            <p>
                {aura.fieldStatus}
            </p>


            <span>
                Resonance:
                {" "}
                {aura.resonanceIntensity}
            </span>


        </div>

    );

}