import type { StrategicContext } from "./StrategicContext";
import { StrategicIntelligenceEngine } from "./StrategicIntelligenceEngine";
import { StrategicMemoryStore } from "./StrategicMemoryStore";

export class CivilizationStrategicRuntime {
    private engine = new StrategicIntelligenceEngine();
    private memory = new StrategicMemoryStore();

    plan(context: StrategicContext) {
        const goal = this.engine.generate(context);
        const evaluation = this.engine.evaluate(goal);
        this.memory.store(evaluation);
        return { goal, evaluation };
    }
}