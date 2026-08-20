/**
 * MCK-BRAIN-ARCH-001.2
 *
 * Pattern Detection Result
 */


import type { ArchitecturePattern } from "./ArchitecturePattern";



export interface PatternDetectionResult {


 detected:boolean;


 patterns:
 ArchitecturePattern[];


 analyzedAt:string;


}