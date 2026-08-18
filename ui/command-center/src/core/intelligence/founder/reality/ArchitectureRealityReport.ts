import {
    ArchitectureRealitySignal
} from "./ArchitectureRealitySignal";


export interface ArchitectureRealityReport {


    healthScore:number;


    healthy:boolean;


    signals:
        ArchitectureRealitySignal[];


    generatedAt:number;
}