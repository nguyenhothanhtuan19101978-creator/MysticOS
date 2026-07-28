import {
    LearningCycleManager
} from "../supervisor/LearningCycleManager";

import {
    ConsolidationEngine
} from "../consolidation/ConsolidationEngine";

import {
    InsightEngine
} from "../insight/InsightEngine";

import {
    MemoryEvolutionEngine
} from "../evolution/MemoryEvolutionEngine";

import type {
    MemoryRecord
} from "../MemoryRecord";



export interface MemoryIntelligenceResult {

    learningCompleted:boolean;

    consolidated:MemoryRecord[];

    insights:MemoryRecord[];

    evolved:MemoryRecord[];

    timestamp:number;

}



export class MemoryIntelligenceBridge {


    private learning =
        new LearningCycleManager();


    private consolidation =
        new ConsolidationEngine();


    private insight =
        new InsightEngine();


    private evolution =
        new MemoryEvolutionEngine();



    /**
     * Execute the complete Memory Intelligence pipeline.
     */
    process(
        agentId:string
    ):MemoryIntelligenceResult{


        this.learning.runCycle(
            agentId
        );


        const consolidated =

            this.consolidation
                .consolidate(
                    agentId
                );


        const insights =

            this.insight
                .generate(
                    agentId
                );


        const evolved =

            this.evolution
                .evolve(
                    agentId
                );


        return {

            learningCompleted:true,

            consolidated,

            insights,

            evolved,

            timestamp:
                Date.now()

        };

    }



}



export const memoryIntelligenceBridge =
    new MemoryIntelligenceBridge();