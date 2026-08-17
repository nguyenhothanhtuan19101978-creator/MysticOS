import {

    ComponentGraphBuilder

}
from "./ComponentGraphBuilder";



export function createMysticOSComponentGraph(){


    const builder =
        new ComponentGraphBuilder();



    return builder.build([



        {

            name:
            "MysticOSWorldComposition",


            file:
            "src/ui/mystic-space/layout/MysticOSWorldComposition.tsx",


            children:[

                "MysticReality3DRenderer",

                "MysticOSSpatialRegion",

                "TempleShell"

            ]

        },



        {


            name:
            "TempleShell",


            file:
            "src/ui/temple/components/TempleShell.tsx",


            children:[

                "MysticCommandSurface",

                "TempleAtmosphere"

            ]

        },



        {

            name:
            "MysticReality3DRenderer",


            file:
            "src/ui/mystic-space/render3d/components/MysticReality3DRenderer.tsx",


            children:[]

        }



    ]);

}