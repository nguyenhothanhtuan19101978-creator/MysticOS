/**
 * MysticOS Intelligence Layer
 *
 * Unified Public API
 *
 * Export toàn bộ hệ thống Intelligence:
 *
 * - Intelligence Engine
 * - Runtime Intelligence
 * - Learning
 * - Decision
 * - Memory
 * - Insight
 * - Query
 * - Trigger
 * - Neural Bus
 *
 * TypeScript:
 * verbatimModuleSyntax compatible
 */


// =====================================
// Core Intelligence
// =====================================

export {
    intelligenceEngine
} from "./IntelligenceEngine";


export {
    intelligenceLoop
} from "./IntelligenceLoop";


export {
    IntelligenceCoordinator
} from "./IntelligenceCoordinator";



// =====================================
// Runtime Intelligence
// =====================================

export {
    RuntimeIntelligenceEngine
} from "./RuntimeIntelligenceEngine";


export {
    LearningRuntime
} from "./LearningRuntime";



// =====================================
// Adaptive Decision
// =====================================

export {
    AdaptiveDecisionEngine
} from "./AdaptiveDecisionEngine";


export type {
    DecisionContext
} from "./DecisionContext";


export type {
    DecisionScore
} from "./DecisionScore";



// =====================================
// Intelligence State
// =====================================

export type {
    IntelligenceSnapshot
} from "./IntelligenceSnapshot";


export type {
    IntelligenceState
} from "./IntelligenceState";



// =====================================
// Intelligence Bridge
// =====================================

export {
    IntelligenceCommandBridge
} from "./bridge";


export type {
    IntelligenceStatus
} from "./bridge";



// =====================================
// Intelligence Bus
// =====================================

export {
    IntelligenceBus
} from "./IntelligenceBus";


export {
    EventBus,
    IntelligenceEvents
} from "./bus";


export type {
    Signal,
    IntelligenceMessage,
    IntelligenceCategory,
    Subscriber,
    IntelligenceEventType
} from "./bus";



// =====================================
// Memory
// =====================================

export * from "./memory";



// =====================================
// Insight
// =====================================

export * from "./insight";



// =====================================
// Query
// =====================================

export * from "./query";



// =====================================
// Trigger
// =====================================

export * from "./trigger";



// =====================================
// Registration
// =====================================

export {
    registerIntelligence
} from "./registerIntelligence";

// =====================================
// Subscribers
// =====================================

export * from "./subscribers";