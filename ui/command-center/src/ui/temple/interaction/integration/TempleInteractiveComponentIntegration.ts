import type { TempleInteractiveComponentBinding } from "./TempleInteractiveComponentBindingContract";

import { templeSurfaceInteractionAdapter } from "../adapter/TempleSurfaceInteractionAdapter";

class TempleInteractiveComponentIntegration {
  private bindings: TempleInteractiveComponentBinding[] = [
    {
      componentId: "TempleShell",

      surfaceId: "temple-main",

      enabled: true,
    },

    {
      componentId: "TempleEmblem",

      surfaceId: "temple-emblem",

      enabled: true,
    },
  ];

  bind(componentId: string) {
    const binding = this.bindings.find(
      (item) => item.componentId === componentId,
    );

    return binding;
  }

  hover(componentId: string) {
    const binding = this.bind(componentId);

    if (!binding?.enabled) {
      return null;
    }

    return templeSurfaceInteractionAdapter.hover(binding.surfaceId);
  }

  click(componentId: string) {
    const binding = this.bind(componentId);

    if (!binding?.enabled) {
      return null;
    }

    return templeSurfaceInteractionAdapter.click(binding.surfaceId);
  }
}

export const templeInteractiveComponentIntegration =
  new TempleInteractiveComponentIntegration();
