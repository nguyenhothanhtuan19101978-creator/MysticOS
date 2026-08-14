import {
 ValidationStatus
} from "./ValidationStatus";


export interface ValidationResult {


 status:ValidationStatus;


 errors:string[];


 warnings:string[];


 evidence:string[];


}
