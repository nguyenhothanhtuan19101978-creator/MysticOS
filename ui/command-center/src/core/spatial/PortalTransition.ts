// src/core/spatial/PortalTransition.ts


export type TransitionState =

    | "none"

    | "fade-out"

    | "loading"

    | "fade-in";




class PortalTransition {


    state:
    TransitionState =
    "none";



    start(){


        this.state =
        "fade-out";


    }



    loading(){


        this.state =
        "loading";


    }




    complete(){


        this.state =
        "fade-in";


    }




    reset(){


        this.state =
        "none";


    }


}



export const portalTransition =
    new PortalTransition();