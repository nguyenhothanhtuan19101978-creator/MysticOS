export class VehicleRouteValidationEngine {


validate(

vehicle:any,

routeId:string

){


if(vehicle.fixedRouteId!==routeId){


return {

valid:false,

reason:
"VEHICLE_FIXED_ROUTE_CONFLICT"

};


}


return {

valid:true

};


}


}

