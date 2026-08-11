# ============================================================
# MCK-CIV-VIS-030
# Civilization Neural Signal Visualization
#
# MysticOS Civilization Spatial Evolution
# ============================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================"
Write-Host " MCK-CIV-VIS-030"
Write-Host " Civilization Neural Signal Visualization"
Write-Host "============================================"
Write-Host ""


$root = "src/ui/civilization/neural-signal"


Write-Host "[1/5] Creating neural signal architecture..."

New-Item `
    -ItemType Directory `
    -Force `
    "$root/tests" |
    Out-Null



Write-Host "[2/5] Creating Neural Signal State..."


@"
export type NeuralSignalStatus =

    | "IDLE"
    | "FLOWING"
    | "AMPLIFIED"
    | "SYNCHRONIZED";


export interface NeuralSignal {

    source:string;

    target:string;

    intensity:number;

    status:NeuralSignalStatus;

}



export const CivilizationNeuralSignals:

NeuralSignal[] =

[

{

source:
"Founder Genesis",

target:
"Intelligence Realm",

intensity:90,

status:
"SYNCHRONIZED"

},

{

source:
"Intelligence Realm",

target:
"Memory River",

intensity:75,

status:
"FLOWING"

},

{

source:
"Memory River",

target:
"Evolution Horizon",

intensity:40,

status:
"AMPLIFIED"

}

];
"@ | Out-File `
"$root/NeuralSignalState.ts" `
-Encoding utf8



Write-Host "[3/5] Creating Signal Pulse Component..."


@"
import type {

NeuralSignal

}

from "./NeuralSignalState";


interface Props {

signal:NeuralSignal;

}


export function SignalPulse(
{
signal
}:Props
){

return (

<div

data-testid="signal-pulse"

className="signal-pulse"

data-status={
signal.status
}

>

⚡

{
signal.source
}

→

{
signal.target
}


<div>

Intensity:
{
signal.intensity
}

%

</div>


</div>

);

}
"@ | Out-File `
"$root/SignalPulse.tsx" `
-Encoding utf8



Write-Host "[4/5] Creating Neural Visualization Surface..."


@"
import {

CivilizationNeuralSignals

}

from "./NeuralSignalState";


import {

SignalPulse

}

from "./SignalPulse";


export function CivilizationNeuralVisualization(){


return (

<section

data-testid="civilization-neural-visualization"

className="civilization-neural-visualization"

>


<h2>

⚡ Civilization Neural Signal Flow

</h2>


{

CivilizationNeuralSignals.map(

(signal,index)=>

<SignalPulse

key={
index
}

signal={
signal
}

/>

)

}


</section>

);


}
"@ | Out-File `
"$root/CivilizationNeuralVisualization.tsx" `
-Encoding utf8



Write-Host "[5/5] Build validation..."

npm run build


Write-Host ""
Write-Host "============================================"
Write-Host " MCK-CIV-VIS-030 PASS"
Write-Host " Neural Signal Visualization Ready"
Write-Host "============================================"