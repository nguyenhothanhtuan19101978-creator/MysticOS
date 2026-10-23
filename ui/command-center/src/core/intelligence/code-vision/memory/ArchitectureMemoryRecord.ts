import type {
    ArchitecturePattern
}
from "./ArchitecturePattern";


export interface ArchitectureMemoryRecord {


    id:string;


    incident:string;


    detectedIssue:string;


    resolution:string;


    pattern:ArchitecturePattern;


    verified:boolean;


    createdAt:string;

}