$root="src/ui/temple/interaction/experience-optimization"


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
export type TempleExperienceQuality =

    | "LOW"
    | "NORMAL"
    | "GOOD"
    | "OPTIMAL";



export interface TempleExperienceOptimization {


    surfaceId:string;


    quality:
    TempleExperienceQuality;


    score:number;


    recommendation:string;


}
'@ |
Set-Content `
"$root/TempleExperienceOptimizationContract.ts"








@'
import type {

TempleExperienceOptimization

}

from "./TempleExperienceOptimizationContract";



class TempleInteractionExperienceOptimization {



evaluate(

surfaceId:string,

interactionCount:number,

stable:boolean

):

TempleExperienceOptimization {



let score = 0;



score += Math.min(

interactionCount * 10,

50

);



if(stable){

score += 50;

}



let quality:

TempleExperienceOptimization["quality"];



if(score>=90){

quality="OPTIMAL";

}

else if(score>=70){

quality="GOOD";

}

else if(score>=40){

quality="NORMAL";

}

else {

quality="LOW";

}



return {


surfaceId,


quality,


score,


recommendation:

quality==="OPTIMAL"

?

"Maintain current experience"

:

"Improve interaction continuity"



};



}



}



export const

templeInteractionExperienceOptimization

=

new TempleInteractionExperienceOptimization();
'@ |
Set-Content `
"$root/TempleInteractionExperienceOptimization.ts"








@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionExperienceOptimization

}

from "../TempleInteractionExperienceOptimization";



describe(

"MCK-UI-INTERACTION-004.8 Experience Optimization",

()=>{


it(

"detects optimal experience",

()=>{


const result =

templeInteractionExperienceOptimization.evaluate(

"temple-main",

5,

true

);



expect(

result.quality

)

.toBe(

"OPTIMAL"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionExperienceOptimization.test.ts"