export class MysticOSZonePlacementProjection {


project(
zone:{ anchor: { x: unknown; y: unknown; z: unknown } }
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
