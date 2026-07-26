export class LifecycleManager {

  private state: string = "CREATED";


  getState(): string {

    return this.state;

  }


  setState(
    state: string
  ): void {

    this.state = state;

  }

}