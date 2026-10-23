import { DecisionIntelligenceRuntimeAdapter } from "./DecisionIntelligenceRuntimeAdapter";
import { DecisionIntelligenceServiceFactory } from "../service/DecisionIntelligenceServiceFactory";

export class DecisionIntelligenceRuntimeAdapterFactory {
    static create(): DecisionIntelligenceRuntimeAdapter {
        const service =
            DecisionIntelligenceServiceFactory.create();

        return new DecisionIntelligenceRuntimeAdapter(service);
    }
}