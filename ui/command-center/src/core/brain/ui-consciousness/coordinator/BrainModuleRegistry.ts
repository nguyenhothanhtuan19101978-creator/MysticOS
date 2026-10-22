export class BrainModuleRegistry {
  private modules: string[] = [
    "UI Memory",

    "Knowledge Graph",

    "Reasoning Engine",

    "Prediction Engine",

    "Simulation Engine",

    "Design Advisor",

    "Evolution Core",
  ];

  getModules() {
    return this.modules;
  }
}
