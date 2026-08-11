import {
MysticCommandCenter
} from "./ui/mystic-space/layout/MysticCommandCenter";
// src/App.tsx

import {
    MysticOSFace
} from "./ui/face/MysticOSFace";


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

import {
    FounderCivilizationSurface
}
from "./ui/founder/civilization/FounderCivilizationSurface";
function App() {


    const status = useKernelStatus();



    return (

        <MysticOSFace>


            {/*

                ðŸ› ThÃ¡nh Äiá»‡n Tháº§n BÃ­

                Experience Entry Point

            */}

            <TempleDashboard />


{/*

    🏛 MysticOS Civilization Spatial Layer

    World
      |
      ├── Mystic Temple
      └── Living Intelligence

*/}

<FounderCivilizationSurface />


<MysticCommandCenter />



            {/*

                âš™ MysticOS Runtime Intelligence

            */}

            <RuntimeDashboard

                status={
                    status
                }

            />



            {/*

                ðŸ§  Intelligence Experience

            */}

            <IntelligenceDashboardPanel />


            <IntelligenceFeedPanel />


            <DecisionTimeline />


            <ActionTimeline />


            <LearningCyclePanel />


            <CapabilityMapPanel />


        </MysticOSFace>

    );

}


export default App;
