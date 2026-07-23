import {
  worldGraph
} from "../../core/world/WorldGraph";



export default function SpatialPortalMenu(){


  const portals =

    worldGraph
      .getNodes()
      .flatMap(

        node =>
          node.portals

      );



  return (

    <div>


      <h2>
        🚪 Spatial Portal Gateway
      </h2>



      {
        portals.map(

          portal => (


            <button

              key={
                portal.id
              }


              onClick={()=>{


                portal.travel(
                  portal.target
                );


              }}


            >

              {portal.icon}

              {" "}

              {portal.title}


            </button>


          )

        )

      }


    </div>

  );


}