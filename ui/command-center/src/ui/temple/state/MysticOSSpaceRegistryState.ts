import {

    MysticOSSpaceRegistry

}
from "../space/MysticOSSpaceRegistry";



import type {

    MysticOSSpaceExpansionContract

}
from "../contracts/MysticOSSpaceExpansionContract";



export const mysticOSSpaceRegistry =

    new MysticOSSpaceRegistry();




export const MYSTICOS_CORE_SPACE:

MysticOSSpaceExpansionContract = {


    id:

        "mysticos-core-space",



    name:

        "MysticOS",



    type:

        "CORE",



    enabled:

        true,



    description:

        "Primary MysticOS presence space"

};