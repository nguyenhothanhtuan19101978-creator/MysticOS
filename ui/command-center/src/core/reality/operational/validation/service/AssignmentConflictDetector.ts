import {
 AssignmentValidationInput
} from "../model/AssignmentValidationInput";


import {
 ValidationResult
} from "../model/ValidationResult";


export class AssignmentConflictDetector {


validate(

 input:AssignmentValidationInput

):ValidationResult{


const errors:string[]=[];

const warnings:string[]=[];

const evidence:string[]=[];



if(!input.driverAvailable){

 errors.push(
 "DRIVER_NOT_AVAILABLE"
 );

}



if(!input.vehicleAvailable){

 errors.push(
 "VEHICLE_NOT_AVAILABLE"
 );

}



if(!input.licenseValid){

 warnings.push(
 "LICENSE_WARNING"
 );

}



if(!input.inspectionValid){

 warnings.push(
 "INSPECTION_WARNING"
 );

}



if(errors.length>0){

 return {

 status:"BLOCKED",

 errors,

 warnings,

 evidence

 };

}



return {

 status:"VALID",

 errors,

 warnings,

 evidence:[

 "DRIVER_AVAILABLE",

 "VEHICLE_AVAILABLE",

 "COMPLIANCE_CHECKED"

 ]

};


}


}
