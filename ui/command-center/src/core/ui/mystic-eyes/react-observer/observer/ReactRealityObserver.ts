import type { ReactRealityComponentEvidence } from "../contracts/ReactRealityComponentEvidence";

type ReactRealityRegistryLike = {
  list(): Array<Pick<ReactRealityComponentEvidence, "id" | "component" | "layer">>;
};

export class ReactRealityObserver {
  observe(registry: ReactRealityRegistryLike): ReactRealityComponentEvidence[] {
    return registry.list().map((item) => ({
      id: item.id,
      component: item.component,
      layer: item.layer,
      mounted: true
    }));
  }
}
