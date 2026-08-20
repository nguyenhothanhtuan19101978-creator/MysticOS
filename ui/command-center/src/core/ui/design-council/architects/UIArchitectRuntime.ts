import type { UIArchitectContract } from "../contracts/UIArchitectContract";


export class UIArchitectRuntime
implements UIArchitectContract {


  id =
  "ui-architect";


  defineSurface(
    name: string
  ) {

    return {

      type:
      "UI_SURFACE",

      name

    };

  }


  defineHierarchy(
    structure: unknown
  ) {

    return {

      type:
      "UI_HIERARCHY",

      structure

    };

  }


}
