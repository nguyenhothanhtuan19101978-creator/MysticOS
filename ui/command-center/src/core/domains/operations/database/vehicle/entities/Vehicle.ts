import type {
 VehicleStatus
}
from "./VehicleStatus";


export interface Vehicle {


id:string;


licensePlate:string;


vehicleType:string;


brand?:string;


model?:string;


seatCount?:number;


status:VehicleStatus;


createdAt:number;


updatedAt:number;


}
