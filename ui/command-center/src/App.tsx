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

import {

    DecisionTimeline

} from "./components/intelligence";

import {

    ActionTimeline

} from "./components/intelligence";

import {

    LearningCyclePanel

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
            <DecisionTimeline />
            <ActionTimeline />
            <LearningCyclePanel />


        </main>


    );


}






export default App;