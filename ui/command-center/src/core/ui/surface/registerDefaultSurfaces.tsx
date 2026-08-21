import {
    surfaceRegistry
}
from "./SurfaceRegistry";


import {
    CommandSurface
}
from "../../../ui/surfaces/CommandSurface";


import {
    RealitySurface
}
from "../../../ui/surfaces/RealitySurface";


import {
    IntelligenceSurface
}
from "../../../ui/surfaces/IntelligenceSurface";



export function registerDefaultSurfaces(){


    surfaceRegistry.register({

        id:"command",

        title:"Command",

        render:()=> <CommandSurface />

    });



    surfaceRegistry.register({

        id:"reality",

        title:"Reality",

        render:()=> <RealitySurface />

    });



    surfaceRegistry.register({

        id:"intelligence",

        title:"Intelligence",

        render:()=> <IntelligenceSurface />

    });


}