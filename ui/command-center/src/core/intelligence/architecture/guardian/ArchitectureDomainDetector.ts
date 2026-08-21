export type ArchitectureDomain =
  | "mystic-brain"
  | "mystic-eye"
  | "reality-3d"
  | "mystic-space-zone"
  | "mystic-space-composition"
  | "mystic-space-entity"
  | "command-center"
  | "ui-system"
  | "test"
  | "tooling"
  | "unknown";


export class ArchitectureDomainDetector {


  detect(
    filePath:string
  ):ArchitectureDomain {


    const path =
      filePath
        .toLowerCase()
        .replace(/\\/g, "/");



    /*
     *
     * TEST
     *
     */

    if(
      path.includes("__tests__") ||
      path.includes(".test.")
    ){

      return "test";

    }



    /*
     *
     * TOOLING
     *
     */

    if(
      path.includes("/tools/")
    ){

      return "tooling";

    }



    /*
     *
     * MYSTIC EYE
     *
     */

    if(
      path.includes(
        "core/intelligence/eye"
      )
      ||
      path.includes(
        "mck-eye"
      )
    ){

      return "mystic-eye";

    }



    /*
     *
     * MYSTIC BRAIN
     *
     */

    if(
      path.includes(
        "core/intelligence/brain"
      )
      ||
      path.includes(
        "mck-brain"
      )
    ){

      return "mystic-brain";

    }



    /*
     *
     * REALITY 3D CORE
     *
     */

    if(
      path.includes(
        "/render3d/"
      )
      ||
      path.includes(
        "/scene/"
      )
      ||
      path.includes(
        "/spatial/"
      )
    ){

      return "reality-3d";

    }



    /*
     *
     * MYSTIC SPACE ZONES
     *
     */

    if(
      path.includes(
        "mystic-space/zones"
      )
    ){

      return "mystic-space-zone";

    }



    /*
     *
     * MYSTIC SPACE COMPOSITION
     *
     */

    if(
      path.includes(
        "mystic-space/layout"
      )
      ||
      path.includes(
        "mystic-space/composition"
      )
    ){

      return "mystic-space-composition";

    }



    /*
     *
     * MYSTIC SPACE ENTITIES
     *
     */

    if(
      path.includes(
        "mystic-space/entities"
      )
    ){

      return "mystic-space-entity";

    }



    /*
     *
     * COMMAND CENTER
     *
     */

    if(
      path.includes(
        "command-center"
      )
    ){

      return "command-center";

    }



    /*
     *
     * GENERAL UI
     *
     */

    if(
      path.includes("/ui/")
    ){

      return "ui-system";

    }



    return "unknown";

  }

}