export class MysticOSZonePlacementProjection {


project(
zone: { anchor: { x: number; y: number; z: number } }
){

return {


x:
zone.anchor.x,


y:
zone.anchor.y,


z:
zone.anchor.z


};


}


}
