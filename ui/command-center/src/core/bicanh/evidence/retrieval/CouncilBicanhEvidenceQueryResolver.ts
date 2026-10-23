import type {
  CouncilBicanhEvidenceQueryMatch,
} from "./CouncilBicanhEvidenceQueryContract.js";


export class CouncilBicanhEvidenceQueryResolver {


  resolve(
    query:string,
  ):
    CouncilBicanhEvidenceQueryMatch[] {


    const matches:
      CouncilBicanhEvidenceQueryMatch[] = [];


    const normalized =
      query.toLowerCase();



    if (
      normalized.includes(
        "renderer",
      )
    ) {

      matches.push({

        resource:
          "src/ui/mystic-space/render3d/components/MysticReality3DRenderer.tsx",

        relevance:
          0.95,

      });

    }


    if (
      normalized.includes(
        "founder",
      )
    ) {

      matches.push({

        resource:
          "src/core/founder",

        relevance:
          0.90,

      });

    }


    if (
      normalized.includes(
        "evidence",
      )
    ) {

      matches.push({

        resource:
          "src/core/bicanh/evidence",

        relevance:
          0.98,

      });

    }


    return matches;

  }

}
