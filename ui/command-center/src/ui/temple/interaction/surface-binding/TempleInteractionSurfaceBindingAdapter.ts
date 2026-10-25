import type {
  TempleBoundSurface,
  TempleSurfaceBinding,
} from "./TempleInteractionSurfaceBindingContract";

class TempleInteractionSurfaceBindingAdapter {
  private bindings: Map<TempleBoundSurface, TempleSurfaceBinding> = new Map();

  bind(
    surface: TempleBoundSurface,

    bindingKey: string,
  ) {
    const binding = {
      surface,

      enabled: true,

      bindingKey,
    };

    this.bindings.set(
      surface,

      binding,
    );

    return binding;
  }

  resolve(surface: TempleBoundSurface) {
    return this.bindings.get(surface);
  }

  unbind(surface: TempleBoundSurface) {
    this.bindings.delete(surface);
  }
}

export const templeInteractionSurfaceBindingAdapter =
  new TempleInteractionSurfaceBindingAdapter();
