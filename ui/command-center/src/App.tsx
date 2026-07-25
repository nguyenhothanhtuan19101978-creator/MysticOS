// src/App.tsx


import FounderChamber

from "./founder/FounderChamber";



import GenesisPortal

from "./universe/GenesisPortal";



import {

    RuntimeStatusPanel

}

from "./ui/components/RuntimeStatusPanel";




function App(){


    return (


        <div>


            <FounderChamber />



            <GenesisPortal />



            <RuntimeStatusPanel />


        </div>


    );


}



export default App;