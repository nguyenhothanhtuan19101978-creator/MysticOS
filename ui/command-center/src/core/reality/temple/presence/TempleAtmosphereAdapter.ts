
export interface TempleAtmosphereChange {


light:number;


ambient:number;


energy:number;


}



export class TempleAtmosphereAdapter {


apply(
change:TempleAtmosphereChange
){

console.log(
"[TEMPLE ATMOSPHERE]",
change
);


}


}

