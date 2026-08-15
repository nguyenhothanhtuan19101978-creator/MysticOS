import "../../../styles/spatial.css";
import {
    SpatialWorldNode
} from "../reality/SpatialWorldNode";


import {
    RealityWorldBridge
} from "../reality/RealityWorldBridge";


import {
    FounderCivilizationSurface
} from "../../founder/civilization/FounderCivilizationSurface";


import {
    TempleDashboard
} from "../../temple";


import {
    MysticCommandCenter
} from "./MysticCommandCenter";


import {
    MysticTempleLivingScene
} from "../living-scene";


import {
    RuntimeDashboard
} from "../../../components/dashboard";


import {
    IntelligenceDashboardPanel,
    IntelligenceFeedPanel,
    DecisionTimeline,
    ActionTimeline,
    LearningCyclePanel,
    CapabilityMapPanel
} from "../../../components/intelligence";



import type {
    KernelStatus
} from "../../../core/status/KernelStatusProvider";



interface Props {

    status: KernelStatus;

}



export function MysticOSWorldComposition({

    status

}: Props){



return (


<RealityWorldBridge>


<SpatialWorldNode

    id="reality"

    zone="reality"

>


    <MysticTempleLivingScene />


</SpatialWorldNode>



<div

data-mysticos-world-composition="true"


style={{


position:"relative",


width:"100%",


minHeight:"100vh",


display:"flex",


flexDirection:"column",


gap:"24px",


color:"#ffffff",


transformStyle:"preserve-3d"



}}



>



<SpatialWorldNode

    id="founder"

    zone="founder"

>


    <FounderCivilizationSurface />


</SpatialWorldNode>





<SpatialWorldNode

    id="temple"

    zone="temple"

>


    <TempleDashboard />


</SpatialWorldNode>





<SpatialWorldNode

    id="command"

    zone="command"

>


    <MysticCommandCenter />


</SpatialWorldNode>





<SpatialWorldNode

    id="intelligence"

    zone="intelligence"

>


    <RuntimeDashboard

        status={status}

    />



    <IntelligenceDashboardPanel />


    <IntelligenceFeedPanel />


    <DecisionTimeline />


    <ActionTimeline />


    <LearningCyclePanel />


    <CapabilityMapPanel />


</SpatialWorldNode>



</div>



</RealityWorldBridge>


);


}

