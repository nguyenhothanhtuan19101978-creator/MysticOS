import {
    MysticRealitySnapshotProvider
} from "../../src/core/ui/reality/MysticRealitySnapshotProvider";



const provider =

    new MysticRealitySnapshotProvider(

        "mystic-living-reality"

    );



const snapshot =

    provider.getRealitySnapshot();



if(

    snapshot.state.canvas !== "active"

){

    throw new Error(

        "Reality snapshot inactive"

    );

}



console.log(

    "MCK-REALITY-BRIDGE-001.3 PASS"

);



console.log(

    JSON.stringify(

        snapshot,

        null,

        2

    )

);