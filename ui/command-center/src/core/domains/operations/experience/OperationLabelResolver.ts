import {
 VehicleLabels
} from "../localization/vi-VN/vehicle.vi";


import {
 DriverLabels
} from "../localization/vi-VN/driver.vi";


import {
 AttendanceLabels
} from "../localization/vi-VN/attendance.vi";


export class OperationLabelResolver {


resolve(
key:string
){

const dictionary={

    ...VehicleLabels,

    ...DriverLabels,

    ...AttendanceLabels

};


return dictionary[key] ?? key;


}


}
