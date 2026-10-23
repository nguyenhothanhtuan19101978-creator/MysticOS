import {
  CouncilBicanhAutonomousEvidenceWorkInvocation,
} from "./CouncilBicanhAutonomousEvidenceWorkInvocation";


import type {
  CouncilBicanhAutonomousEvidenceWorkRuntimeRequest,
  CouncilBicanhAutonomousEvidenceWorkRuntimeResponse,
} from "./CouncilBicanhAutonomousEvidenceWorkRuntimeContract";


import type {
  CouncilBicanhAutonomousEvidenceWorkLifecycle,
} from "./CouncilBicanhAutonomousEvidenceWorkLifecycleContract";


import type {
  CouncilBicanhAutonomousEvidenceWorkObservation,
} from "./CouncilBicanhAutonomousEvidenceWorkObservationContract";


export class CouncilBicanhAutonomousEvidenceWorkRuntime {

  private readonly work:
    CouncilBicanhAutonomousEvidenceWorkInvocation;


  private readonly lifecycle:
    Map<
      string,
      CouncilBicanhAutonomousEvidenceWorkLifecycle
    >;


  constructor(
    work?:
      CouncilBicanhAutonomousEvidenceWorkInvocation,
  ) {

    this.work =
      work
      ??
      new CouncilBicanhAutonomousEvidenceWorkInvocation();


    this.lifecycle =
      new Map();

  }


  async execute(
    request:
      CouncilBicanhAutonomousEvidenceWorkRuntimeRequest,
  ):
    Promise<CouncilBicanhAutonomousEvidenceWorkRuntimeResponse> {

    const createdAt =
      new Date().toISOString();


    const created:
      CouncilBicanhAutonomousEvidenceWorkLifecycle = {

        workId:
          request.workId,

        objective:
          request.objective,

        status:
          "CREATED",

        createdAt,

      };


    this.lifecycle.set(
      request.workId,
      created,
    );


    const startedAt =
      new Date().toISOString();


    const running:
      CouncilBicanhAutonomousEvidenceWorkLifecycle = {

        workId:
          request.workId,

        objective:
          request.objective,

        status:
          "RUNNING",

        createdAt,

        startedAt,

      };


    this.lifecycle.set(
      request.workId,
      running,
    );


    try {

      const result =
        await this.work.invoke(
          request,
        );


      const completedAt =
        new Date().toISOString();


      const completed:
        CouncilBicanhAutonomousEvidenceWorkLifecycle = {

          workId:
            request.workId,

          objective:
            request.objective,

          status:
            "COMPLETED",

          createdAt,

          startedAt,

          completedAt,

        };


      this.lifecycle.set(
        request.workId,
        completed,
      );


      return {

        work:
          result,

        lifecycle:
          completed,

      };

    } catch (error) {

      const failureReason =
        error instanceof Error
          ? error.message
          : String(error);


      const failed:
        CouncilBicanhAutonomousEvidenceWorkLifecycle = {

          workId:
            request.workId,

          objective:
            request.objective,

          status:
            "FAILED",

          createdAt,

          startedAt,

          failureReason,

        };


      this.lifecycle.set(
        request.workId,
        failed,
      );


      throw error;

    }

  }


  getLifecycle(
    workId:
      string,
  ):
    CouncilBicanhAutonomousEvidenceWorkLifecycle
    | null {

    return (
      this.lifecycle.get(workId)
      ??
      null
    );

  }


  getObservation(
    workId:
      string,
  ):
    CouncilBicanhAutonomousEvidenceWorkObservation
    | null {

    const lifecycle =
      this.lifecycle.get(
        workId,
      );


    if (
      lifecycle ===
      undefined
    ) {

      return null;

    }


    return {

      workId:
        lifecycle.workId,

      objective:
        lifecycle.objective,

      status:
        lifecycle.status,

      createdAt:
        lifecycle.createdAt,

      ...(lifecycle.startedAt !== undefined
        ? {
            startedAt:
              lifecycle.startedAt,
          }
        : {}),

      ...(lifecycle.completedAt !== undefined
        ? {
            completedAt:
              lifecycle.completedAt,
          }
        : {}),

      ...(lifecycle.failureReason !== undefined
        ? {
            failureReason:
              lifecycle.failureReason,
          }
        : {}),

      observedAt:
        new Date().toISOString(),

    };

  }

}
