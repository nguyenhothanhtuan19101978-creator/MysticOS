import type {

    MysticOSSpatialCompositionContract

}
from "../contracts/MysticOSSpatialCompositionContract";


import {

    MYSTICOS_CORE_ZONE

}
from "./MysticOSSpatialZones";


import {

    MYSTICOS_CORE_ANCHOR

}
from "./MysticOSSpaceAnchors";



export const MYSTICOS_CORE_COMPOSITION:

MysticOSSpatialCompositionContract = {


    id:

        "mysticos-core-composition",



    zone:

        MYSTICOS_CORE_ZONE,



    anchor:

        MYSTICOS_CORE_ANCHOR,



    active:

        true


};