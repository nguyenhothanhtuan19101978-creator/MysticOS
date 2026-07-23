import {
  useSpatial
} from "../../core/spatial/SpatialContext";


import {
  spatialService
} from "../../core/spatial/SpatialService";



export default function SpatialPortalMenu(){


  const {
    currentSpace,
    enterSpace
  } = useSpatial();



  const portals =
    spatialService.getCurrentPortals(
      currentSpace
    );



  return (

    <div className="spatial-portal-menu">


      <h3>
        🌌 Current Space
      </h3>


      <div className="current-space">

        {currentSpace}

      </div>



      <h3>
        🌀 Available Portals
      </h3>



      {
        portals.length === 0 ? (

          <div>

            No available portals

          </div>


        ) : (


          portals.map(
            (portal)=>(


              <button

                key={portal!.id}

                className="portal-button"

                onClick={()=>{

                  enterSpace(
                    portal!.id
                  );

                }}

              >


                <span>

                  {portal!.icon}

                </span>


                <span>

                  {portal!.title}

                </span>


              </button>


            )

          )


        )
      }


    </div>

  );


}