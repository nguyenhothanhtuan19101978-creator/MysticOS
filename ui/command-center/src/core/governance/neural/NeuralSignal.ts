/**
 * Governance Neural Signal
 *
 * MCK-003.GOV.SEC.7.5
 */


export type NeuralSignalType =

    | "SECURITY"

    | "POLICY"

    | "IDENTITY"

    | "BEHAVIOR"

    | "SYSTEM";





export interface NeuralSignal {


    id:string;


    type:NeuralSignalType;


    source:string;


    value:number;


    timestamp:number;


}