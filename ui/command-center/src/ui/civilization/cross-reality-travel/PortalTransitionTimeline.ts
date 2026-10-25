import { CurrentCrossRealityTravel } from "./CrossRealityTravelState";

export interface TransitionEvent {
  stage: string;

  progress: number;
}

export const PortalTransitionTimeline: TransitionEvent[] = [
  {
    stage: "Departure",

    progress: 25,
  },

  {
    stage: "Portal Crossing",

    progress: 60,
  },

  {
    stage: "Reality Alignment",

    progress: 88,
  },

  {
    stage: "Arrival",

    progress: 100,
  },
];

export function CurrentTransitionProgress() {
  return {
    progress: CurrentCrossRealityTravel.transitionProgress,

    destination: CurrentCrossRealityTravel.destinationRealm,
  };
}
