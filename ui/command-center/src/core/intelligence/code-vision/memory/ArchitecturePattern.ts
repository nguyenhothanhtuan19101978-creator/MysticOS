export interface ArchitecturePattern {

    id: string;


    name: string;


    category:
        | "RUNTIME"
        | "UI"
        | "DEPENDENCY"
        | "BOUNDARY"
        | "PERFORMANCE";


    description: string;


    preventionRule: string;


    confidence: number;

}