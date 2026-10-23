import type { PredictionContext } from "./PredictionContext";
import { PredictiveIntelligenceEngine } from "./PredictiveIntelligenceEngine";
import { PredictiveMemoryStore } from "./PredictiveMemoryStore";

export class CivilizationPredictiveRuntime {
    private engine = new PredictiveIntelligenceEngine();
    private memory = new PredictiveMemoryStore();

    predict(context: PredictionContext) {
        const result = this.engine.predict(context);
        this.memory.store(result);
        return result;
    }

    history() {
        return this.memory.all();
    }
}