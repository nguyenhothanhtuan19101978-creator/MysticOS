$ErrorActionPreference = "Stop"

$root = "T:\mysticos\mysticos\ui\command-center"

Write-Host "=== MCK-UI-ARCH-002.3.1 Spatial World Composition ==="


$target = Join-Path `
    $root `
    "src\ui\mystic-space\layout\MysticOSWorldComposition.tsx"


$dir = Split-Path $target


if (!(Test-Path $dir)) {

    New-Item `
        -ItemType Directory `
        -Path $dir `
        -Force | Out-Null

}



@'
import {

    MysticOSSpatialRegion

}
from "./MysticOSSpatialRegion";


import {

    TempleDashboard

}
from "../../temple";


import {

    FounderCivilizationSurface

}
from "../../founder/civilization/FounderCivilizationSurface";


import {

    MysticCommandCenter

}
from "./MysticCommandCenter";


import {

    RuntimeDashboard

}
from "../../../components/dashboard";


import {

    IntelligenceDashboardPanel,
    IntelligenceFeedPanel,
    DecisionTimeline,
    ActionTimeline,
    LearningCyclePanel,
    CapabilityMapPanel

}
from "../../../components/intelligence";



interface Props {

    status:any;

}



export function MysticOSWorldComposition({

    status

}:Props){


    return (

        <>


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



        </>

    );

}

'@ | Set-Content `
    -Encoding UTF8 `
    $target



Write-Host ""
Write-Host "Created:"
Write-Host $target
Write-Host ""



Write-Host "=== DONE ==="