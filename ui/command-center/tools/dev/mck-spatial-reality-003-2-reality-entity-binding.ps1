# ==================================================
# MCK-SPATIAL-REALITY-003.2
# Reality Entity Binding
# ==================================================

$root="src/ui/mystic-space/reality"



Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-003.2 ==="



@'
export interface RealityEntityTransform {

    x:number;

    y:number;

    z:number;

}



export interface RealityEntity {


    id:string;


    name:string;


    type:

        | "founder"

        | "temple"

        | "intelligence"

        | "command";



    transform:RealityEntityTransform;



    presence:number;


    active:boolean;



}



export class RealityEntityRegistry {



private entities:

RealityEntity[] = [];




register(

entity:RealityEntity

){


this.entities.push(entity);


}




getAll(){

return this.entities;

}




get(

id:string

){

return this.entities.find(

entity => entity.id === id

);


}



}



export const realityEntityRegistry =

new RealityEntityRegistry();

'@ | Out-File `
-Encoding utf8 `
"$root/RealityEntityRegistry.ts"



@'
import type {

ReactNode

} from "react";



import {

useEffect

}

from "react";



import {

realityEntityRegistry

}

from "./RealityEntityRegistry";




interface Props {


id:string;


name:string;


type:

"founder"

|

"temple"

|

"intelligence"

|

"command";



position?:{

x:number;

y:number;

z:number;

};



children:ReactNode;


}



export function RealityEntityBinding({


id,

name,

type,

position={

x:0,

y:0,

z:0

},

children



}:Props){



useEffect(()=>{


realityEntityRegistry.register({


id,


name,


type,


transform:position,


presence:1,


active:true



});



},[id]);




return (


<section


data-reality-entity={id}



style={{


position:"relative",


transform:


`

translate3d(

${position.x}px,

${position.y}px,

${position.z}px

)

`,



transformStyle:

"preserve-3d"



}}



>


{children}


</section>


);


}
'@ | Out-File `
-Encoding utf8 `
"$root/RealityEntityBinding.tsx"



Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-003.2 COMPLETE"