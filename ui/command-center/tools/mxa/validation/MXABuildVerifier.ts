import { execSync } from "child_process";

export class MXABuildVerifier {

  run(): boolean {

    try {

      execSync(
        "npm run build",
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
