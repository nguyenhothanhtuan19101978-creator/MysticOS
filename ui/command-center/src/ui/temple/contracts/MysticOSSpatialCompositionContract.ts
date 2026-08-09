import type {
    MysticOSSpatialZoneContract
}
from "./MysticOSSpatialZoneContract";


import type {
    MysticOSSpaceAnchorContract
}
from "./MysticOSSpaceAnchorContract";



export interface MysticOSSpatialCompositionContract {


    id:

        string;



    zone:

        MysticOSSpatialZoneContract;



    anchor:

        MysticOSSpaceAnchorContract;



    active:

        boolean;


}