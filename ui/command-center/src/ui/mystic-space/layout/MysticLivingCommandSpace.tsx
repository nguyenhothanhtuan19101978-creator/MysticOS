import {
    getMysticSpatialData
} from "../providers/MysticSpatialDataProvider";


import {
    RuntimeSurfacePanel
} from "../surfaces/RuntimeSurfacePanel";


import {
    IntelligenceSurfacePanel
} from "../surfaces/IntelligenceSurfacePanel";


import {
    ConstitutionSurfacePanel
} from "../surfaces/ConstitutionSurfacePanel";


import {
    adaptRuntimeSurface
} from "../adapter/MysticRuntimeSurfaceAdapter";


import {
    adaptIntelligenceSurface
} from "../adapter/MysticIntelligenceSurfaceAdapter";


import {
    adaptConstitutionSurface
} from "../adapter/MysticConstitutionSurfaceAdapter";



export function MysticLivingCommandSpace() {


    const data =
        getMysticSpatialData();



    const runtimeSurface =
        adaptRuntimeSurface(
            data.runtime
        );



    const intelligenceSurface =
        adaptIntelligenceSurface(
            data.intelligence
        );



    const constitutionSurface =
        adaptConstitutionSurface(
            data.governance
        );



    return (

        <section

            data-mystic-living-space="active"

            style={{

                display:
                    "grid",


                gap:
                    "24px"

            }}

        >


            <RuntimeSurfacePanel

                runtime={
                    runtimeSurface
                }

            />



            <IntelligenceSurfacePanel

                intelligence={
                    intelligenceSurface
                }

            />



            <ConstitutionSurfacePanel

                constitution={
                    constitutionSurface
                }

            />


        </section>

    );

}