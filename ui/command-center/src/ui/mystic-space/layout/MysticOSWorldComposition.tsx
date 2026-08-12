import {
    MysticOSSpatialRegion
} from "./MysticOSSpatialRegion";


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


interface Props {

    status:any;

}


export function MysticOSWorldComposition({

    status

}:Props){


    return (

        <div

            data-mysticos-world-composition="true"

            style={{

                position:"relative",

                width:"100%",

                minHeight:"100%",

                display:"flex",

                flexDirection:"column",

                gap:"16px",

                color:"#ffffff"

            }}

        >


            <MysticOSSpatialRegion

                id="founder"

                zone="founder"

            >

                <FounderCivilizationSurface />

            </MysticOSSpatialRegion>



            <MysticOSSpatialRegion

                id="temple"

                zone="temple"

            >

                <TempleDashboard />

            </MysticOSSpatialRegion>



            <MysticOSSpatialRegion

                id="command"

                zone="command"

            >

                <MysticCommandCenter />

            </MysticOSSpatialRegion>



            <MysticOSSpatialRegion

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


            </MysticOSSpatialRegion>


        </div>

    );

}