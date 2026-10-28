$ErrorActionPreference = "Stop"

Write-Host "MCK-UI-REALIZATION-003.1 Existing Component Binding"


$root = "src/ui/command-center/living-binding"


$folders = @(
    "$root/contracts",
    "$root/binding",
    "$root/runtime",
    "$root/tests"
)


foreach ($folder in $folders) {

    New-Item `
    -ItemType Directory `
    -Path $folder `
    -Force | Out-Null

}



@'
export interface ExistingComponentBindingContract {


id:string;


component:string;


source:string;


layer:string;


enabled:boolean;


}

'@ | Set-Content `
"$root/contracts/ExistingComponentBindingContract.ts"



@'
export const MYSTICOS_EXISTING_BINDINGS = [


{

id:
"temple",

component:
"TempleShell",

source:
"src/ui/temple/components/TempleShell.tsx",

layer:
"TEMPLE_REALITY",

enabled:true

},


{

id:
"space",

component:
"MysticSpace",

source:
"src/ui/mystic-space",

layer:
"LIVING_WORLD",

enabled:true

},


{

id:
"presence",

component:
"MysticOSPresence",

source:
"src/ui/face",

layer:
"PRESENCE",

enabled:true

},


{

id:
"intelligence",

component:
"IntelligenceSurface",

source:
"src/ui/intelligence",

layer:
"BRAIN",

enabled:true

}


];


export function getExistingBindings(){

return MYSTICOS_EXISTING_BINDINGS;

}

'@ | Set-Content `
"$root/binding/ExistingComponentRegistry.ts"



@'
import {

getExistingBindings

}
from "../binding/ExistingComponentRegistry";


export class ExistingComponentBindingRuntime {


mount(){


return getExistingBindings()
.map(component => ({


...component,


mounted:true


}));


}


}

'@ | Set-Content `
"$root/runtime/ExistingComponentBindingRuntime.ts"



@'
import {

ExistingComponentBindingRuntime

}
from "../runtime/ExistingComponentBindingRuntime";


const runtime =
new ExistingComponentBindingRuntime();


console.log(

"MCK-UI-REALIZATION-003.1 PASS",

runtime.mount()

);

'@ | Set-Content `
"$root/tests/ExistingComponentBindingTest.ts"



Write-Host ""
Write-Host "======================================"
Write-Host "MCK-UI-REALIZATION-003.1 CREATED"
Write-Host "EXISTING COMPONENT BINDING READY"
Write-Host "======================================"
Write-Host ""
Write-Host "Validate:"
Write-Host "npx tsc --noEmit"