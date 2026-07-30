import { execSync } from "child_process";

export class MXAArchitectureVerifier {

  run(): boolean {

    try {

      execSync(
        "npm run architecture:scan",
        {
          stdio: "inherit"
        }
      );

      return true;

    } catch {

      return false;

    }
  }
}
