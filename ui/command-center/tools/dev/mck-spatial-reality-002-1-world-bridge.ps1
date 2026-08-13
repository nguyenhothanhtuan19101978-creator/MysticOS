# ==================================================
# MCK-SPATIAL-REALITY-002.1
# Reality World Bridge Foundation
# ==================================================

$root = "src/ui/mystic-space/reality"


Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-002.1 ==="


New-Item `
-ItemType Directory `
-Force `
-Path $root | Out-Null



@'
import type {
    ReactNode
} from "react";


interface Props {

    id:string;

    z?:number;

    children:ReactNode;

}



export function SpatialWorldNode({

    id,

    z = 0,

    children

}:Props){


return (

<section


data-spatial-node={id}



style={{


position:"relative",


transform:

`translateZ(${z}px)`,



transformStyle:

"preserve-3d",



width:"100%",



minHeight:"auto",



display:"flex",



flexDirection:"column"



}}


>


{children}


</section>


);


}
'@ | Out-File `
-Encoding utf8 `
"$root/SpatialWorldNode.tsx"



@'
import type {
    ReactNode
} from "react";


interface Props {

    children:ReactNode;

}



export function RealityWorldBridge({

children

}:Props){



return (


<div


data-reality-world-bridge="true"



style={{


position:"relative",


width:"100%",


height:"100%",



transformStyle:

"preserve-3d",



perspective:

"1200px"



}}


>


{children}


</div>


);


}
'@ | Out-File `
-Encoding utf8 `
"$root/RealityWorldBridge.tsx"



Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-002.1 COMPLETE"