import {
  useSpatial
} from "./core/spatial/SpatialContext";


import SpatialPortalMenu
from "./ui/spatial/SpatialPortalMenu";


import SceneLoader
from "./core/runtime/SceneLoader";



function App(){


 const {
  currentSpace
 } = useSpatial();



 return (

  <div className="app-container">


    <header>

      <h1>
        🌌 MysticOS Command Center
      </h1>


      <p>
        Active Space:

        <strong>
          {" "}
          {currentSpace}
        </strong>

      </p>


    </header>



    <main>


      <SceneLoader />


      <SpatialPortalMenu />


    </main>


  </div>

 );


}



export default App;