// src/App.tsx


import {

    RuntimeDashboard

} from "./components/dashboard";



import {

    useKernelStatus

} from "./hooks/useKernelStatus";



import {

    IntelligenceFeedPanel,

    IntelligenceDashboardPanel,

    DecisionTimeline,

    ActionTimeline,

    LearningCyclePanel,

    CapabilityMapPanel

} from "./components/intelligence";



import {

    TempleDashboard

} from "./ui/temple";





function App() {



    const status =

        useKernelStatus();





    return (


        <main>


            {/*

                🏛 Thánh Điện Thần Bí

                Experience Entry Point

            */}

            <TempleDashboard />





            {/*

                ⚙ MysticOS Runtime Intelligence

            */}

            <RuntimeDashboard

                status={
                    status
                }

            />





            {/*

                🧠 Intelligence Experience

            */}

            <IntelligenceDashboardPanel />


            <IntelligenceFeedPanel />


            <DecisionTimeline />


            <ActionTimeline />


            <LearningCyclePanel />


            <CapabilityMapPanel />



        </main>


    );

}



export default App;