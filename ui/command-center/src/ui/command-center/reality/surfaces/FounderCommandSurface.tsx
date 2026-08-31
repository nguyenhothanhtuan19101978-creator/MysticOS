import {
  FounderCommandSurface as FounderExperienceSurface,
} from "../../../../experience/founder-command-surface/FounderCommandSurface";

import {
  createFounderCommandModel,
} from "../../../../experience/founder-command-surface/FounderCommandComposition";


export function FounderCommandSurface() {

  const model =
    createFounderCommandModel();

  return (
    <FounderExperienceSurface
      model={model}
    />
  );

}
