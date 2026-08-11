$ErrorActionPreference = "Stop"


$root =
"src/ui/civilization/spatial"


New-Item `
$root `
-ItemType Directory `
-Force | Out-Null



@'
export function CivilizationAtmosphereLayer() {


    return (

        <div
            data-testid="civilization-atmosphere-layer"
            className="civilization-atmosphere"
        >

            <div
                className="civilization-aura"
            />

            <div
                className="civilization-core-light"
            />

        </div>

    );

}
'@ | Set-Content `
"$root/CivilizationAtmosphereLayer.tsx" `
-Encoding UTF8



@'
import {
CivilizationAtmosphereLayer
}
from "./CivilizationAtmosphereLayer";


import {
CivilizationWorldCanvas
}
from "./CivilizationWorldCanvas";



export function MysticOSCivilizationViewport(){


    return (

        <section
            data-testid="mysticos-civilization-viewport"
            className="mysticos-civilization-viewport"
        >

            <CivilizationAtmosphereLayer />


            <CivilizationWorldCanvas />


        </section>

    );


}
'@ | Set-Content `
"$root/MysticOSCivilizationViewport.tsx" `
-Encoding UTF8



@'
.mysticos-civilization-viewport {


    position: relative;

    min-height: 420px;

    overflow: hidden;

    border-radius: 24px;

    background:
        radial-gradient(
            circle at center,
            #302060,
            #080812
        );

}



.civilization-atmosphere {


    position:absolute;

    inset:0;

}



.civilization-aura {


    position:absolute;

    inset:20%;

    border-radius:50%;


    background:
        radial-gradient(
            circle,
            rgba(160,120,255,.45),
            transparent 70%
        );


    animation:
        auraPulse 6s infinite;

}



.civilization-core-light {


    position:absolute;

    left:50%;

    top:50%;

    width:120px;

    height:120px;


    transform:
        translate(-50%,-50%);


    border-radius:50%;


    background:
        radial-gradient(
            circle,
            #fff,
            #a875ff,
            transparent
        );


}



@keyframes auraPulse {


    0% {

        opacity:.4;

        transform:scale(.9);

    }


    50% {

        opacity:.8;

        transform:scale(1.1);

    }


    100% {

        opacity:.4;

        transform:scale(.9);

    }


}
'@ | Add-Content `
"src/index.css"



Write-Host ""
Write-Host "==========================================="
Write-Host "MCK-CIV-VIS-006.2 COMPLETE"
Write-Host "Civilization Spatial Atmosphere Added"
Write-Host "==========================================="