import { UIMetaLearningEngine } from "../learning/UIMetaLearningEngine";

export class MetaLearningRuntime {
  private engine = new UIMetaLearningEngine();

  learn(events: string[]) {
    return this.engine.learn(events);
  }
}
