import type {
 DriverType
}
from "./DriverType";


import type {
 DriverStatus
}
from "./DriverStatus";


export interface Driver {


id:string;

employeeCode:string;

fullName:string;


driverType:DriverType;


status:DriverStatus;


phone?:string;


licenseClass?:string;


createdAt:number;

updatedAt:number;


}
