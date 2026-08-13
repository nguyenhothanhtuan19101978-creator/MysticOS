import type {
MysticOSSpatialPositionContract
}
from "./MysticOSSpatialPositionContract";


export interface MysticOSEntitySpatialPlacementContract {


    entityId:string;


    zoneId:string;


    position:MysticOSSpatialPositionContract;


    anchorType:string;


    active:boolean;


}
