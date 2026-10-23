/**
 * MysticOS Constitution Intelligence Panel v1.0
 *
 * Role:
 * - Display constitution intelligence
 * - Read-only observation surface
 */



import {

    runtimeHealingConstitutionIntelligenceHook

}
from "../../core/runtime/RuntimeHealingConstitutionIntelligenceHook";







export function ConstitutionIntelligencePanel(){




    const state =

        runtimeHealingConstitutionIntelligenceHook

            .read();







    if(

        !state.available

    ){

        return (

            <div>

                Constitution Intelligence unavailable.

            </div>

        );

    }







    const surface =

        state.surface;







    return (

        <div>


            <h2>

                Constitution Intelligence

            </h2>



            <div>

                Module:

                {" "}

                {surface?.module}

            </div>



            <div>

                Governance:

                {" "}

                {surface?.governanceState}

            </div>



            <div>

                Confidence:

                {" "}

                {surface?.confidence}

            </div>



            <div>

                Evidence:

                {" "}

                {surface?.evidenceId}

            </div>



            <div>

                Observation:

                {" "}

                {surface?.observation}

            </div>



            <div>

                Mode:

                {" "}

                READ ONLY

            </div>


        </div>

    );

}