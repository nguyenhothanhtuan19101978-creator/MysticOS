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
