/**
 * MysticOS Architecture Intelligence
 *
 * Architecture AI Module Registry
 *
 * MCK-019.C.6.6.9
 */


/*
|--------------------------------------------------------------------------
| Core Intelligence
|--------------------------------------------------------------------------
*/


export {
    ArchitectureIntelligence
}
from "./ArchitectureIntelligence";


export {
    ArchitectureService
}
from "./ArchitectureService";


export {
    ArchitectureBridge
}
from "./ArchitectureBridge";


export type {
    ArchitectureState
}
from "./ArchitectureState";





/*
|--------------------------------------------------------------------------
| Governance
|--------------------------------------------------------------------------
*/


export {
    GovernanceEngine
}
from "./GovernanceEngine";





/*
|--------------------------------------------------------------------------
| Optimization
|--------------------------------------------------------------------------
*/


export {
    OptimizationEngine
}
from "./OptimizationEngine";


export {
    AutonomousOptimizationLoop
}
from "./AutonomousOptimizationLoop";


export type {
    ArchitectureScoreState
}
from "./ArchitectureScoreState";





/*
|--------------------------------------------------------------------------
| Evolution Proposal
|--------------------------------------------------------------------------
*/


export type {
    EvolutionProposal
}
from "./EvolutionProposal";


export type {
    SelfEvolutionPolicy
}
from "./SelfEvolutionPolicy";


export {
    EvolutionApprovalGate
}
from "./EvolutionApprovalGate";


export {
    SelfEvolutionController
}
from "./SelfEvolutionController";





/*
|--------------------------------------------------------------------------
| Evolution Execution
|--------------------------------------------------------------------------
*/


export type {
    EvolutionExecutionPlan
}
from "./EvolutionExecutionPlan";


export {
    EvolutionValidator
}
from "./EvolutionValidator";


export {
    EvolutionRollback
}
from "./EvolutionRollback";


export {
    EvolutionExecutor
}
from "./EvolutionExecutor";