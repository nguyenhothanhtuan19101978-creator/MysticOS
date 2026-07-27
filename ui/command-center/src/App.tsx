// src/App.tsx


import {

    RuntimeDashboard

} from "./components/dashboard";



import {

    useKernelStatus

} from "./hooks/useKernelStatus";
import {

    IntelligenceFeedPanel

} from "./components/intelligence";


import {

    IntelligenceDashboardPanel

} from "./components/intelligence";






function App() {



    const status =

        useKernelStatus();






    return (


        <main>


            <RuntimeDashboard

                status={
                    status
                }

            />



            <IntelligenceDashboardPanel />
            <IntelligenceFeedPanel />


        </main>


    );


}






export default App;