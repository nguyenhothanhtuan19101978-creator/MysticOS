// src/core/intelligence/index.ts


// Intelligence Dashboard Layer

export {

    intelligenceEngine,

} from "./IntelligenceEngine";



export type {

    IntelligenceSnapshot,

} from "./IntelligenceSnapshot";




// Intelligence Runtime Layer

export {

    intelligenceLoop,

    IntelligenceLoop,

} from "./IntelligenceLoop";



// Intelligence State

export type {

    IntelligenceState,

} from "./IntelligenceState";
export { IntelligenceBus } from "./IntelligenceBus";
export { IntelligenceEvents } from "./bus/EventTypes";

export * from "./bridge";
