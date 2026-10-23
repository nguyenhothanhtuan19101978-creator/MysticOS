import type {
    MysticOSLayerName,
    MysticOSSpatialLayerGovernanceContract
}
from "./MysticOSSpatialLayerGovernanceContract";



const SPATIAL_LAYER_ORDER:
Record<MysticOSLayerName, number> = {


    reality: 0,


    "spatial-world": 20,


    founder: 40,


    temple: 60,


    overlay: 90

};



export class MysticOSSpatialLayerGovernance
implements MysticOSSpatialLayerGovernanceContract {



    getLayerOrder() {

        return {
            ...SPATIAL_LAYER_ORDER
        };

    }



    canLayerCover(
        source: MysticOSLayerName,
        target: MysticOSLayerName
    ) {


        return (
            SPATIAL_LAYER_ORDER[source]
            >
            SPATIAL_LAYER_ORDER[target]
        );

    }



    isProtectedLayer(
        layer: MysticOSLayerName
    ) {


        return (
            layer === "founder"
            ||
            layer === "temple"
        );

    }


}