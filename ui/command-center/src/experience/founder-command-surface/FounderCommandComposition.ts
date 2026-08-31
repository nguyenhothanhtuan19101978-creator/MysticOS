import {
  FounderContinuityRuntime,
} from "../../core/founder/continuity/FounderContinuityRuntime";

import {
  FounderContinuityProjection,
} from "../../core/founder/continuity/FounderContinuityProjection";

import {
  FounderContinuityExperienceBinding,
} from "../../core/founder/continuity/FounderContinuityExperienceBinding";

import {
  FounderContinuityExperienceRuntime,
} from "../../core/founder/continuity/FounderContinuityExperienceRuntime";

import {
  FounderContinuityReflectionLayer,
} from "../../core/founder/continuity/FounderContinuityReflection";

import type {
  FounderCommandModel,
} from "./model/FounderCommandModel";

import {
  FounderExperienceRuntime,
} from "./experience-runtime/FounderExperienceRuntime";

import type {
  FounderExperienceRuntimeState,
} from "./experience-runtime/FounderExperienceRuntimeState";

import {
  FounderCommandRuntimeBinding,
} from "./runtime-binding/FounderCommandRuntimeBinding";


const founderExperienceRuntime =
  new FounderExperienceRuntime({
    runtimeId: "founder-command",
    status: "INITIALIZING",
    updatedAt: Date.now(),
  } satisfies FounderExperienceRuntimeState);


const founderContinuityRuntime =
  new FounderContinuityRuntime();


const continuityProjection =
  new FounderContinuityProjection();


const continuityBinding =
  new FounderContinuityExperienceBinding();


const continuityExperienceRuntime =
  new FounderContinuityExperienceRuntime(
    continuityBinding.bind(
      continuityProjection.project(
        founderContinuityRuntime.getState()
      )
    )
  );


const continuityReflection =
  new FounderContinuityReflectionLayer();


const commandRuntimeBinding =
  new FounderCommandRuntimeBinding();


export function createFounderCommandModel(): FounderCommandModel {

  const experienceContext =
    commandRuntimeBinding.bind(
      founderExperienceRuntime
    );


  const projection =
    continuityProjection.project(
      founderContinuityRuntime.getState()
    );


  continuityExperienceRuntime.updateContext(
    continuityBinding.bind(
      projection
    )
  );


  const reflection =
    continuityReflection.reflect(
      continuityExperienceRuntime.getRuntimeState()
    );


  return {

    founderId:
      projection.founderId,

    mission:
      experienceContext.mission,

    activeFocus:
      experienceContext.operationFocus,

    assets:
      [],

    currentDecision:
      experienceContext.decisionFocus,

    continuitySignal:
      reflection.continuitySignal,

  };

}


export {
  founderContinuityRuntime,
  founderExperienceRuntime,
};
