import type { LearningExperience } from "./LearningExperience";
import { MetaLearningEngine } from "./MetaLearningEngine";
import { MetaKnowledgeStore } from "./MetaKnowledgeStore";

export class CivilizationMetaLearningRuntime {
    private engine = new MetaLearningEngine();
    private memory = new MetaKnowledgeStore();

    learn(experience: LearningExperience) {
        const evaluation = this.engine.evaluate(experience);
        this.memory.store(evaluation);
        return evaluation;
    }

    knowledge() {
        return this.memory.all();
    }
}