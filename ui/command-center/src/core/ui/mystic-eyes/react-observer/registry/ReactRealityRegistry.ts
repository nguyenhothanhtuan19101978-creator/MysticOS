import type { ReactRealityComponentEvidence } from "../contracts/ReactRealityComponentEvidence";

type ReactRealityComponentRegistration = Pick<
  ReactRealityComponentEvidence,
  "id" | "component" | "layer"
>;

export class ReactRealityRegistry {
  private components: ReactRealityComponentRegistration[] = [];

  register(component: ReactRealityComponentRegistration): void {
    this.components.push(component);
  }

  list(): ReactRealityComponentRegistration[] {
    return this.components;
  }
}
