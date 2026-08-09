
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


export function MysticLivingCommandSpace() {

    const data =
        getMysticSpatialData();


    const runtimeSurface =
        adaptRuntimeSurface(
            data.runtime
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

                status={
                    data.intelligence.state
                }

            />


            <ConstitutionSurfacePanel

                evidence={
                    data.governance.state
                }

            />

        </section>

    );

}

