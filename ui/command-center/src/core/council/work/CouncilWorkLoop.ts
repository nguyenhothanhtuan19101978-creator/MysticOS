import {
  CouncilDailyWorkInvocation,
} from "../../bicanh/consultation/daily/CouncilDailyWorkInvocation";

import type {
  CouncilDailyWorkRequest,
} from "../../bicanh/consultation/daily/CouncilDailyWorkContract";

import {
  councilWorkContinuationResolver,
} from "./CouncilWorkContinuationResolver";
import {
  councilWorkContinuationExecutor,
} from "./CouncilWorkContinuationExecutor";

import type {
  CouncilWorkRequest,
  CouncilWorkResult,
  CouncilWorkIteration,
} from "./CouncilWorkContract";

export class CouncilWorkLoop {

  static readonly DEFAULT_MAX_ITERATIONS = 8;

  private readonly dailyWork =
    new CouncilDailyWorkInvocation();

  async invoke(
    request:
      CouncilWorkRequest,
  ):
    Promise<CouncilWorkResult> {

    const maxIterations =
      request.maxIterations
      ?? CouncilWorkLoop.DEFAULT_MAX_ITERATIONS;

    if (maxIterations < 1) {
      throw new Error(
        "Council Work maxIterations must be at least 1",
      );
    }

    let currentRequest:
      CouncilDailyWorkRequest = {
      requester:
        request.requester,

      workId:
        request.workId,

      objective:
        request.objective,

      question:
        request.question,

      checkpoint:
        request.checkpoint,

      resource:
        request.resource,
    };

    const iterations:
      CouncilWorkIteration[] = [];

    const seenContinuations =
      new Set<string>();

    for (
      let index = 0;
      index < maxIterations;
      index += 1
    ) {

      const response =
        await this.dailyWork.invoke(
          currentRequest,
        );

      if (
        response.nextWork.length === 0
      ) {

        iterations.push({
          index,
          request: currentRequest,
          response,
          continuation: null,
        });

        return {
          kind:
            "COUNCIL_WORK",

          workId:
            request.workId,

          status:
            "COMPLETED",

          iterations,

          finalResponse:
            response,
        };
      }

      const nextWork =
        response.nextWork[0];

      const continuation =
        councilWorkContinuationResolver.resolve(
          currentRequest,
          nextWork,
        );

      if (
        continuation === null
      ) {

        iterations.push({
          index,
          request: currentRequest,
          response,
          continuation: null,
        });

        return {
          kind:
            "COUNCIL_WORK",

          workId:
            request.workId,

          status:
            "BLOCKED",

          iterations,

          finalResponse:
            response,
        };
      }

      const continuationKey =
  [
    currentRequest.checkpoint,
    continuation.action,
  ].join(":");

      if (
        seenContinuations.has(
          continuationKey,
        )
      ) {

        iterations.push({
          index,
          request: currentRequest,
          response,
          continuation,
        });

        return {
          kind:
            "COUNCIL_WORK",

          workId:
            request.workId,

          status:
            "BLOCKED",

          iterations,

          finalResponse:
            response,
        };
      }

      seenContinuations.add(
  continuationKey,
);

const execution =
  councilWorkContinuationExecutor.execute(
    continuation,
  );

if (
  continuation.action ===
    "INSPECT-REALITY"
  &&
  !execution.executed
) {

  iterations.push({
    index,
    request: currentRequest,
    response,
    continuation,
  });

  return {
    kind:
      "COUNCIL_WORK",

    workId:
      request.workId,

    status:
      "BLOCKED",

    iterations,

    finalResponse:
      response,
  };
}

iterations.push({
  index,
  request: currentRequest,
  response,
  continuation,
});

if (
  index + 1 >= maxIterations
) {

  return {
    kind:
      "COUNCIL_WORK",

    workId:
      request.workId,

    status:
      "MAX_ITERATIONS",

    iterations,

    finalResponse:
      response,
  };
}

let nextRequest:
  CouncilDailyWorkRequest =
    continuation.request;

if (
  continuation.action ===
    "INSPECT-REALITY"
  &&
  execution.realityInspection
) {

  nextRequest = {

    ...continuation.request,

    realityInspection: {

      status:
        execution.realityInspection.available
          === true
          ? "PASS"
          : "FAIL",


      ...execution.realityInspection,

    },

  };
}

currentRequest =
  nextRequest;
    }

    throw new Error(
      "Council Work loop terminated unexpectedly",
    );
  }
}

export const councilWorkLoop =
  new CouncilWorkLoop();