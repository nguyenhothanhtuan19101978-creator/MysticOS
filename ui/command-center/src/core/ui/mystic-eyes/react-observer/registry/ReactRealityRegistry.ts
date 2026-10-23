interface ReactRealityComponent {
  id: string;
  component: unknown;
  layer: string;
}

export class ReactRealityRegistry {
  private components: ReactRealityComponent[] = [];

  register(component: ReactRealityComponent) {
    this.components.push(component);
  }

  list() {
    return this.components;
  }
}