import { getExistingBindings } from "../binding/ExistingComponentRegistry";

export class ExistingComponentBindingRuntime {
  mount() {
    return getExistingBindings().map((component) => ({
      ...component,

      mounted: true,
    }));
  }
}
