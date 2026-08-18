/**
 * MCK-BRAIN-ARCH-001.2
 *
 * Pattern Detection Result
 */


import {
 ArchitecturePattern
}
from "./ArchitecturePattern";



export interface PatternDetectionResult {


 detected:boolean;


 patterns:
 ArchitecturePattern[];


 analyzedAt:string;


}