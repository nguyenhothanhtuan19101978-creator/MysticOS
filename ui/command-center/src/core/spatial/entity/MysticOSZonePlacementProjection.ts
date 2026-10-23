export class MysticOSZonePlacementProjection {


project(
zone:any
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
