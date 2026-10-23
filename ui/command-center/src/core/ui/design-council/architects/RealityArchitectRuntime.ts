import type { RealityArchitectContract } from "../contracts/RealityArchitectContract";


export class RealityArchitectRuntime
implements RealityArchitectContract {


  id =
  "reality-architect";


  defineSpace(
    name: string
  ) {

    return {

      type:
      "REALITY_SPACE",

      name

    };

  }


  defineAtmosphere(
    atmosphere: unknown
  ) {

    return {

      type:
      "ATMOSPHERE",

      atmosphere

    };

  }


}
