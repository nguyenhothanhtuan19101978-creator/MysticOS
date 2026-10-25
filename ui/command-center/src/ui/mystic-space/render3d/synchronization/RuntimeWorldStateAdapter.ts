export interface RealityStateAdapter<T> {
  read(): T;
}

export class RuntimeWorldStateAdapter<T> implements RealityStateAdapter<T> {
  private source: T;

  constructor(source: T) {
    this.source = source;
  }

  read() {
    return this.source;
  }
}
