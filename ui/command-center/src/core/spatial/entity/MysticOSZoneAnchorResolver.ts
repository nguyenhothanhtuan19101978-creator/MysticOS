export class MysticOSZoneAnchorResolver {


resolve(
zoneId:string
){

interface ZoneAnchor { x: number; y: number; z: number; }

const zones: Record<string, ZoneAnchor> = {


"temple-core":{

x:0,

y:1,

z:0

},


"presence-zone":{

x:3,

y:0,

z:2

}


};


return zones[zoneId]
??
{

x:0,

y:0,

z:0

};


}


}
