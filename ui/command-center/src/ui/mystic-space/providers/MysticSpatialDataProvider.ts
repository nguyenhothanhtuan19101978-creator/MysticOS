import {
    createSpatialBinding
} from "../binding/MysticSpatialBindingAdapter";

import {
    getMysticBrainSnapshot
} from "./MysticBrainSnapshotProvider";


export function getMysticSpatialData(){

    const brain =
        getMysticBrainSnapshot();


    return createSpatialBinding(
        brain
    );

}