import type { TempleExperienceState } from "./TempleCommandExperienceContract";

class TempleCommandExperienceLayer {
  private state: TempleExperienceState = {
    surfaceId: "",

    event: "LEAVE",

    active: false,
  };

  dispatch(
    surfaceId: string,

    event: TempleExperienceState["event"],
  ) {
    this.state = {
      surfaceId,

      event,

      active: event !== "LEAVE",
    };

    return this.state;
  }

  snapshot() {
    return this.state;
  }
}

export const templeCommandExperienceLayer = new TempleCommandExperienceLayer();
