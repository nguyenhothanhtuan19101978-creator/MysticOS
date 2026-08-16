$root="src/ui/temple/interaction/adapter"


$folders=@(
    $root,
    "$root/tests"
)


foreach($folder in $folders){

    if(!(Test-Path $folder)){

        New-Item `
        -ItemType Directory `
        -Path $folder `
        | Out-Null

    }

}



@'
export interface TempleSurfaceInteractionAdapter {

    surfaceId:string;

    onHover():void;

    onClick():void;

    onLeave():void;

}
'@ |
Set-Content `
"$root/TempleSurfaceInteractionAdapterContract.ts"





@'
import {

templeCommandExperienceLayer

}

from "../experience/TempleCommandExperienceLayer";



import {

templeInteractionVisualFeedbackBinding

}

from "../visual/TempleInteractionVisualFeedbackBinding";



class TempleSurfaceInteractionAdapter {



hover(surfaceId:string){


const experience =

templeCommandExperienceLayer.dispatch(

surfaceId,

"FOCUS"

);



return templeInteractionVisualFeedbackBinding.bind(

surfaceId,

experience.event

);


}




click(surfaceId:string){


const experience =

templeCommandExperienceLayer.dispatch(

surfaceId,

"CLICK"

);



return templeInteractionVisualFeedbackBinding.bind(

surfaceId,

"ACTIVE"

);


}





leave(surfaceId:string){


return templeInteractionVisualFeedbackBinding.bind(

surfaceId,

"LEAVE"

);


}


}



export const templeSurfaceInteractionAdapter =

new TempleSurfaceInteractionAdapter();
'@ |
Set-Content `
"$root/TempleSurfaceInteractionAdapter.ts"






@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeSurfaceInteractionAdapter

}

from "../TempleSurfaceInteractionAdapter";



describe(

"MCK-UI-INTERACTION-002.4 Surface Adapter",

()=>{


it(

"returns active feedback on click",

()=>{


const result =

templeSurfaceInteractionAdapter.click(

"temple-main"

);



expect(

result.state

)

.toBe(

"ACTIVE"

);



});


});
'@ |
Set-Content `
"$root/tests/TempleSurfaceInteractionAdapter.test.ts"




Write-Host "

MCK-UI-INTERACTION-002.4 generated successfully

"