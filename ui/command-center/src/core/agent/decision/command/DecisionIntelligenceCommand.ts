import type { DecisionIntelligenceCommandContract } from "./DecisionIntelligenceCommandContract";
import { DecisionIntelligenceCommandAdapterFactory } from "../adapter/DecisionIntelligenceCommandAdapterFactory";

export class DecisionIntelligenceCommand
    implements DecisionIntelligenceCommandContract {

    private readonly adapter =
        DecisionIntelligenceCommandAdapterFactory.create();

    execute() {
        return this.adapter.execute();
    }
}