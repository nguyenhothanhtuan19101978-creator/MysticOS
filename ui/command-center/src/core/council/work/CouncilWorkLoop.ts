import { CouncilDailyWorkInvocation } from "../../bicanh/consultation/daily/CouncilDailyWorkInvocation";

import type {
  CouncilDailyWorkRequest,
  CouncilDailyWorkResponse,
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

import {
  InMemoryCouncilWorkContinuityStore,
} from "./InMemoryCouncilWorkContinuityStore";

import type {
  CouncilWorkContinuityStore,
} from "./CouncilWorkContinuityContract";

export class CouncilWorkLoop {

  static readonly DEFAULT_MAX_ITERATIONS =
    8;

  private readonly dailyWork:
    CouncilDailyWorkInvocation;

  private readonly continuityStore:
    CouncilWorkContinuityStore;

  constructor(
  dailyWork:
    CouncilDailyWorkInvocation =
      new CouncilDailyWorkInvocation(),

  continuityStore:
    CouncilWorkContinuityStore =
      new InMemoryCouncilWorkContinuityStore(),
) {
  this.dailyWork =
    dailyWork;

  this.continuityStore =
    continuityStore;
}

  async invoke(
    request: CouncilWorkRequest,
  ): Promise<CouncilWorkResult> {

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

        realityInspection:
  request.realityInspection,  

        securityContext:
          request.securityContext,

      };


    const iterations:
      CouncilWorkIteration[] = [];


    const seenContinuations =
      new Set<string>();
await this.continuityStore.save({
  workId: currentRequest.workId,
  request: currentRequest,
  updatedAt: new Date().toISOString(),
});

    for (
      let index = 0;
      index < maxIterations;
      index += 1
    ) {

      let response:
        CouncilDailyWorkResponse;


      /*
       * Phase 4 failure boundary.
       *
       * Daily Work is allowed to fail when the canonical
       * evidence substrate cannot establish authoritative
       * evidence.
       *
       * The failure MUST NOT be converted into a fabricated
       * CouncilDailyWorkResponse or Decision Context.
       *
       * Instead Council Work terminates honestly as BLOCKED.
       */
      try {

        response =
          await this.dailyWork.invoke(
            currentRequest,
          );

            } catch (error) {

        console.error(
          "=== COUNCIL WORK DAILY WORK FAILED ===",
          JSON.stringify(
            {
              iterationIndex: index,
              workId: request.workId,
              checkpoint: request.checkpoint,
              error:
                error instanceof Error
                  ? {
                      name: error.name,
                      message: error.message,
                      stack: error.stack,
                    }
                  : String(error),
            },
            null,
            2,
          ),
        );

        return {

          kind:
            "COUNCIL_WORK",

          workId:
            request.workId,

          status:
            "BLOCKED",

          iterations,

          finalResponse:
            null,

          failure: {

            code:
              "DAILY_WORK_FAILED",

            message:
              error instanceof Error
                ? error.message
                : String(error),

            iterationIndex:
              index,

          },

        };

      }


      if (
        response.nextWork.length === 0
      ) {

        iterations.push({

          index,

          request:
            currentRequest,

          response,

          continuation:
            null,

        });
await this.continuityStore.clear(
  currentRequest.workId,
);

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


      console.log(
        "=== WORK LOOP BEFORE RESOLVE ===",
        JSON.stringify(
          {

            index,

            action:
              nextWork.id,

            hasRealityInspection:
              currentRequest.realityInspection !== null &&
              currentRequest.realityInspection !== undefined,

            realityInspectionStatus:
              currentRequest.realityInspection?.status,

            observationCount:
              currentRequest.realityInspection?.observations?.length,

          },
          null,
          2,
        ),
      );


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

          request:
            currentRequest,

          response,

          continuation:
            null,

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

          request:
            currentRequest,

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
        await councilWorkContinuationExecutor.execute(
          continuation,
        );


      if (
        continuation.action ===
          "INSPECT-REALITY" &&
        !execution.executed
      ) {

        iterations.push({

          index,

          request:
            currentRequest,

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
      if (
  (
    continuation.action ===
      "ACQUIRE-EVIDENCE" ||
    continuation.action ===
      "VERIFY-EVIDENCE-AUTHORITY" ||
    continuation.action ===
      "COMPLETE-DECISION-CONTEXT"
  ) &&
  !execution.executed
) {
        iterations.push({

          index,

          request:
            currentRequest,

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

        request:
          currentRequest,

        response,

        continuation,

      });


      if (
        index + 1 >=
        maxIterations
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
        execution.action ===
          "INSPECT-REALITY" &&
        execution.realityInspection?.report
      ) {

        nextRequest = {

          ...continuation.request,

          realityInspection:
            execution.realityInspection.report,

        };

      }
await this.continuityStore.save({
  workId: nextRequest.workId,
  request: nextRequest,
  updatedAt: new Date().toISOString(),
});

      console.log(
        "=== WORK LOOP NEXT REQUEST ===",
        JSON.stringify(
          {

            index,

            continuationAction:
              continuation.action,

            hasRealityInspection:
              nextRequest.realityInspection !== null &&
              nextRequest.realityInspection !== undefined,

            realityInspectionStatus:
              nextRequest.realityInspection?.status,

            observationCount:
              nextRequest.realityInspection?.observations?.length,

          },
          null,
          2,
        ),
      );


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