import type {
    OperationalRealityState,
} from "../../../operation/reality/contracts/OperationalRealityStateContract";

import type {
    OperationalAnomaly,
} from "../../../operation/reality/contracts/OperationalAnomalyContract";

import type {
    TempleRealityEvent,
} from "../../../reality/temple/TempleRealityEvent";

export type RealityAuthority =
    | "OPERATIONAL"
    | "TEMPLE"
    | "COMBINED";

export interface RealityContext {

    authority: RealityAuthority;

    operationalState?: OperationalRealityState;

    anomalies: OperationalAnomaly[];

    templeEvents: TempleRealityEvent[];

    observedAt: string;

    continuity: number;

    confidence: number;
}