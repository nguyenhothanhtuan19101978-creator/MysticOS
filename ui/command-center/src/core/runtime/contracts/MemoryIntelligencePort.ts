/**
 * MysticOS Memory Intelligence Port
 *
 * Runtime -> Intelligence Contract
 *
 * MCK-A1.2.3
 */


export interface MemoryOperationResult {


    success:boolean;


    message?:
    string;


    data?:
    unknown;


}






export interface MemoryIntelligenceStatus {


    supervisor?:
    unknown;


    consolidation?:
    unknown;


}







export interface MemoryIntelligencePort {


    start():
    Promise<void>;



    stop():
    Promise<void>;



    status():
    MemoryIntelligenceStatus;



    /**
     * Memory health inspection
     */
    inspect():
    unknown;



    /**
     * Trigger learning evolution
     */
    evolve():
    MemoryOperationResult;


}