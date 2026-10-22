export class ScenarioSimulationRunner {
  run(scenario: string) {
    return {
      scenario,

      state: "SIMULATED",

      events: ["Layout evaluated", "Runtime dependency checked"],
    };
  }
}
