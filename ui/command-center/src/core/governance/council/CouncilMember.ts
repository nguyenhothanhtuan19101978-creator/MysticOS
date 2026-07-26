/**
 * Council Member Definition
 */


import type {
    CouncilRole
}
from "./CouncilRole";





export interface CouncilMember {


    id:string;


    name:string;


    role:CouncilRole;


    authorityLevel:number;


    active:boolean;


}