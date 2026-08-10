import type {
  UiSpatialComposition,
  UiSpatialZone
} from "./UiSpatialComposition";

export function buildSpatialComposition(
  artifacts: {
    file:string;
    space:string;
  }[]
): UiSpatialComposition[] {

  return artifacts.map(item => ({
    artifact:item.file,
    zone:mapZone(item.space),
    confidence:item.space === "UNKNOWN" ? 0.4 : 0.9
  }));
}


function mapZone(space:string):UiSpatialZone {

  switch(space){

    case "FOUNDER_SPACE":
      return "FOUNDER_SPACE";

    case "INTELLIGENCE_SPACE":
      return "INTELLIGENCE_SPACE";

    case "RUNTIME_SPACE":
      return "RUNTIME_SPACE";

    case "CONSTITUTION_SPACE":
      return "CONSTITUTION_SPACE";

    case "MEMORY_SPACE":
      return "MEMORY_SPACE";

    case "AGENT_SPACE":
      return "AGENT_SPACE";

    default:
      return "UNKNOWN_SPACE";
  }
}