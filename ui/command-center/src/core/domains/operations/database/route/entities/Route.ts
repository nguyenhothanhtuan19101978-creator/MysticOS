import type {
 RouteStatus
}
from "./RouteStatus";


import type {
 RouteType
}
from "./RouteType";


export interface Route {


id:string;


code:string;


name:string;


origin:string;


destination:string;


routeType:RouteType;


status:RouteStatus;


createdAt:number;


updatedAt:number;


}
