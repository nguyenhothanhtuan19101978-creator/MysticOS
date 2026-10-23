interface ReactRealityRegistryItem {
  id: string;
  component: unknown;
  layer: string;
}

interface ReactRealityRegistrySource {
  list(): ReactRealityRegistryItem[];
}

export class ReactRealityObserver {
  observe(registry: ReactRealityRegistrySource) {
    return registry.list().map((item) => ({
      id: item.id,
      component: item.component,
      layer: item.layer,
      mounted: true,
    }));
  }
}