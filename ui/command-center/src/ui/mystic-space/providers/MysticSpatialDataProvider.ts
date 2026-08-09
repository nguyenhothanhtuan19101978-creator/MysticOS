import {
    createSpatialBinding
}
from "../binding/MysticSpatialBindingAdapter";


import {
    getMysticBrainSnapshot
}
from "./MysticBrainSnapshotProvider";



export function getMysticSpatialData(){


    const brain =
        getMysticBrainSnapshot();



    return createSpatialBinding({


        runtime: {


            status:
                brain.runtime.status,


            health:
                brain.runtime.health,


            services:
                brain.runtime.services,


        },



        intelligence: {


            state:
                brain.intelligence.state,


            confidence:
                brain.intelligence.confidence,


            observations:
                brain.intelligence.observations,


        },



        constitution: {


            state:
                brain.governance.state,


            evidence:
                brain.governance.evidence,


            approved:
                brain.governance.approved,


        }


    });


}