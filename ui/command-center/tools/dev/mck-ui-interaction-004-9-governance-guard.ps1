$root="src/ui/temple/interaction/governance"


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
export type TempleInteractionPermission =

    | "ALLOW"
    | "LIMIT"
    | "DENY";



export interface TempleInteractionGovernanceDecision {


    surfaceId:string;


    permission:
    TempleInteractionPermission;


    reason:string;


}
'@ |
Set-Content `
"$root/TempleInteractionGovernanceGuardContract.ts"






@'
import type {

TempleInteractionGovernanceDecision

}

from "./TempleInteractionGovernanceGuardContract";



class TempleInteractionGovernanceGuard {



check(

surfaceId:string

):

TempleInteractionGovernanceDecision {



switch(surfaceId){


case "founder":

return {


surfaceId,


permission:"ALLOW",


reason:

"Founder priority surface protected"


};



case "temple":

return {


surfaceId,


permission:"ALLOW",


reason:

"Temple interaction permitted"


};



case "intelligence":

return {


surfaceId,


permission:"LIMIT",


reason:

"Intelligence requires boundary control"


};



case "command":

return {


surfaceId,


permission:"LIMIT",


reason:

"Command requires explicit authorization"


};



default:

return {


surfaceId,


permission:"DENY",


reason:

"Unknown surface blocked"


};



}



}



}



export const

templeInteractionGovernanceGuard

=

new TempleInteractionGovernanceGuard();
'@ |
Set-Content `
"$root/TempleInteractionGovernanceGuard.ts"








@'
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionGovernanceGuard

}

from "../TempleInteractionGovernanceGuard";



describe(

"MCK-UI-INTERACTION-004.9 Governance Guard",

()=>{


it(

"protects founder priority",

()=>{


const result =

templeInteractionGovernanceGuard.check(

"founder"

);



expect(

result.permission

)

.toBe(

"ALLOW"

);



});





it(

"blocks unknown surface",

()=>{


const result =

templeInteractionGovernanceGuard.check(

"unknown"

);



expect(

result.permission

)

.toBe(

"DENY"

);



});



});
'@ |
Set-Content `
"$root/tests/TempleInteractionGovernanceGuard.test.ts"