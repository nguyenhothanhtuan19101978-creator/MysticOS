export class MysticTempleEnvironmentRuntime {
  state = {
    active: true,

    energyLevel: 1,

    pillarCount: 8,
  };

  getState() {
    return this.state;
  }
}
