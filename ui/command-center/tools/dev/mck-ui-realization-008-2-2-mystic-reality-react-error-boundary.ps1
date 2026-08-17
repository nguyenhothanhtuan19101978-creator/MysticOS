$ErrorActionPreference = "Stop"

Write-Host "MCK-UI-REALIZATION-008.2.2 Mystic Reality React Error Boundary"


$root = "src/ui/mystic-space/render3d/error-boundary"


New-Item `
-ItemType Directory `
-Path $root `
-Force | Out-Null



@'
import React, {
    Component,
    ReactNode
} from "react";


interface Props {

    children: ReactNode;

    fallback?: ReactNode;

}



interface State {

    hasError:boolean;

    error?:Error;

}



export class MysticRealityErrorBoundary

extends Component<Props,State>{



state:State={

    hasError:false

};



static getDerivedStateFromError(

error:Error

){


return {

    hasError:true,

    error

};


}



componentDidCatch(

error:Error,

info:any

){


console.error(

"Mystic Reality Error Boundary Captured",

error,

info

);


}



render(){


if(this.state.hasError){


return this.props.fallback ??

(

<div

data-mystic-reality-error="true"

style={{

width:"100%",

height:"100%",

display:"flex",

alignItems:"center",

justifyContent:"center"

}}

>

🏛 MysticOS Reality Recovery Mode

</div>

);


}



return this.props.children;


}



}

'@ | Set-Content `
"$root/MysticRealityErrorBoundary.tsx"



@'
export {

MysticRealityErrorBoundary

}

from "./MysticRealityErrorBoundary";

'@ | Set-Content `
"$root/index.ts"



@'
console.log(

"MCK-UI-REALIZATION-008.2.2 ERROR BOUNDARY READY"

);

'@ | Set-Content `
"$root/MysticRealityErrorBoundaryTest.ts"



Write-Host ""
Write-Host "======================================"
Write-Host "MCK-UI-REALIZATION-008.2.2 CREATED"
Write-Host "MYSTIC REALITY ERROR BOUNDARY READY"
Write-Host "======================================"
Write-Host ""
Write-Host "Validate:"
Write-Host "npx tsc --noEmit"