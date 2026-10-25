import { CurrentInfiniteJourney } from "./InfiniteJourneyState";

export function JourneyEvolutionTracker() {
  return {
    level: CurrentInfiniteJourney.discoveredRealms,

    energy: CurrentInfiniteJourney.journeyEnergy,

    evaluate() {
      return {
        status: "Evolution progressing",
      };
    },
  };
}
