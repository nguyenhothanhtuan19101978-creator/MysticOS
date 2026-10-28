// MysticBrainSnapshotProvider

import {
getMysticRuntimeBrain
}
from "./MysticRuntimeBrainProvider";


import {
getMysticIntelligenceBrain
}
from "./MysticIntelligenceBrainProvider";


import {
getMysticConstitutionBrain
}
from "./MysticConstitutionBrainProvider";


export function getMysticBrainSnapshot(){

    return {

        runtime:
            getMysticRuntimeBrain(),


        intelligence:
            getMysticIntelligenceBrain(),


        governance:
            getMysticConstitutionBrain()

    };

}
