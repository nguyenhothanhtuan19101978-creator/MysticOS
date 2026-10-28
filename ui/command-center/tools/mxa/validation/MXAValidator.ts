import { MXABuildVerifier } from "./MXABuildVerifier";
import { MXAArchitectureVerifier } from "./MXAArchitectureVerifier";

export class MXAValidator {

  validate() {

    const build =
      new MXABuildVerifier()
        .run();

    const architecture =
      new MXAArchitectureVerifier()
        .run();

    return {
      build,
      architecture
    };
  }
}
