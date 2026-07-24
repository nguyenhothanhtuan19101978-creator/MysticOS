import {
    useSpatial
}
from "../../../core/spatial/SpatialContext";



export default function PortalList(){


    const {
        moveTo
    } =
    useSpatial();



    const portals = [

        "command-center",

        "ai-council-space",

        "knowledge-galaxy",

        "simulation-lab"

    ];



    return (

        <div>


            <h3>
                🚪 Available Portals
            </h3>


            {
                portals.map(
                    portal=>(

                    <button

                    key={portal}

                    onClick={()=>
                        moveTo(portal)
                    }

                    >

                    → {portal}

                    </button>

                    )
                )
            }


        </div>

    );

}