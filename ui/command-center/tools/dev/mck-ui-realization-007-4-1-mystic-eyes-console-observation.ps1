$ErrorActionPreference = "Stop"

Write-Host "MCK-UI-REALIZATION-007.4.1 Mystic Eyes Browser Console Observation Gateway"


$root = "src/core/ui/mystic-eyes/browser-console"


$folders = @(
    "$root/contracts",
    "$root/capture",
    "$root/runtime",
    "$root/report",
    "$root/tests"
)


foreach ($folder in $folders) {

    New-Item `
    -ItemType Directory `
    -Path $folder `
    -Force | Out-Null

}



@'
export interface BrowserConsoleEvidence {


errors:string[];


warnings:string[];


logs:string[];


timestamp:string;


}

'@ | Set-Content `
"$root/contracts/BrowserConsoleEvidence.ts"



@'
export class BrowserConsoleObserver {


private errors:string[] = [];

private warnings:string[] = [];

private logs:string[] = [];



start(){


const originalError =
console.error;


const originalWarn =
console.warn;


const originalLog =
console.log;



console.error =
(...args:any[])=>{


this.errors.push(

args.join(" ")

);


originalError(...args);


};



console.warn =
(...args:any[])=>{


this.warnings.push(

args.join(" ")

);


originalWarn(...args);


};



console.log =
(...args:any[])=>{


this.logs.push(

args.join(" ")

);


originalLog(...args);


};



}



capture(){


return {


errors:this.errors,


warnings:this.warnings,


logs:this.logs,


timestamp:

new Date().toISOString()


};


}


}

'@ | Set-Content `
"$root/capture/BrowserConsoleObserver.ts"



@'
import {

BrowserConsoleObserver

}
from "../capture/BrowserConsoleObserver";


export class MysticEyesConsoleRuntime {


observer =
new BrowserConsoleObserver();



activate(){


this.observer.start();



return {


status:
"LISTENING",


target:
"Browser Console"


};


}



snapshot(){


return this.observer.capture();


}


}

'@ | Set-Content `
"$root/runtime/MysticEyesConsoleRuntime.ts"



@'
export class BrowserRealityDiagnosis {


analyze(evidence:any){


return {


consoleErrors:
evidence.errors.length,


consoleWarnings:
evidence.warnings.length,


runtimeHealthy:

evidence.errors.length === 0


};


}


}

'@ | Set-Content `
"$root/report/BrowserRealityDiagnosis.ts"



@'
import {

MysticEyesConsoleRuntime

}
from "../runtime/MysticEyesConsoleRuntime";


const runtime =
new MysticEyesConsoleRuntime();


console.log(

"MYSTIC EYES CONSOLE GATEWAY",

runtime.activate()

);

console.log(

"CURRENT CONSOLE EVIDENCE",

runtime.snapshot()

);

'@ | Set-Content `
"$root/tests/MysticEyesConsoleGatewayTest.ts"



Write-Host ""
Write-Host "======================================"
Write-Host "MCK-UI-REALIZATION-007.4.1 CREATED"
Write-Host "MYSTIC EYES CONSOLE OBSERVATION READY"
Write-Host "======================================"
Write-Host ""
Write-Host "Validate:"
Write-Host "npx tsc --noEmit"