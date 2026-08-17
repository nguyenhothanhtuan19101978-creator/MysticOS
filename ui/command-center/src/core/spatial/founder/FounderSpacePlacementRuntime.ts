import type {
    FounderSpacePlacementContract
}
from "./FounderSpacePlacementContract";


export const FounderSpacePlacementRuntime = {


    createDefault():

    FounderSpacePlacementContract {

        return {

            id:
                "founder-sanctum",

            zone:
                "founder",

            position:{

                x:0,

                y:0,

                z:10

            },

            scale:{

                x:1,

                y:1,

                z:1

            },

            visible:true

        };

    }


};
