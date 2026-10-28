import { PerformanceAnalyzer }
from "./PerformanceAnalyzer";

import { OptimizationProposalManager }
from "./OptimizationProposalManager";

import { EvolutionGovernanceGuard }
from "./EvolutionGovernanceGuard";


export class SelfEvolutionEngine {


    private analyzer =
        new PerformanceAnalyzer();


    private optimizer =
        new OptimizationProposalManager();


    private governance =
        new EvolutionGovernanceGuard();



    evolve(
        system: unknown
    ) {


        const analysis =
            this.analyzer.analyze(
                system
            );


        const proposal =
            this.optimizer.create(
                analysis
            );


        return this.governance.review(
            proposal
        );

    }


}
