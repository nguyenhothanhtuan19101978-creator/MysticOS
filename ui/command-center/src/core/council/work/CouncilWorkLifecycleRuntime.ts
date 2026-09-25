import type {
  CouncilWorkAction,
  CouncilWorkLifecycleState,
} from "./CouncilWorkContract";


export interface CouncilWorkLifecycle {

  readonly workId:
    string;

  readonly state:
    CouncilWorkLifecycleState;

  readonly updatedAt:
    string;

  readonly blockedReason?:
    string;

}


export class CouncilWorkLifecycleRuntime {

  private readonly lifecycle:
    Map<
      string,
      CouncilWorkLifecycle
    >;


  constructor() {

    this.lifecycle =
      new Map();

  }


  create(
    workId:
      string,
  ):
    CouncilWorkLifecycle {

    if (
      this.lifecycle.has(
        workId,
      )
    ) {

      throw new Error(
        `CouncilWork lifecycle already exists: ${workId}`,
      );

    }


    const lifecycle:
      CouncilWorkLifecycle = {

        workId,

        state:
          "PENDING",

        updatedAt:
          new Date().toISOString(),

      };


    this.lifecycle.set(
      workId,
      lifecycle,
    );


    return lifecycle;

  }


  transition(
    workId:
      string,

    action:
      CouncilWorkAction,
  ):
    CouncilWorkLifecycle {

    const current =
      this.lifecycle.get(
        workId,
      );


    if (
      current ===
      undefined
    ) {

      throw new Error(
        `CouncilWork lifecycle not found: ${workId}`,
      );

    }


    const nextState =
      this.resolveNextState(
        current.state,
        action,
      );


    const next:
      CouncilWorkLifecycle = {

        workId,

        state:
          nextState,

        updatedAt:
          new Date().toISOString(),

        ...(action.type === "BLOCK"
          ? {
              blockedReason:
                action.reason,
            }
          : {}),

      };


    this.lifecycle.set(
      workId,
      next,
    );


    return next;

  }


  get(
    workId:
      string,
  ):
    CouncilWorkLifecycle
    | null {

    return (
      this.lifecycle.get(
        workId,
      )
      ??
      null
    );

  }


  private resolveNextState(
    current:
      CouncilWorkLifecycleState,

    action:
      CouncilWorkAction,
  ):
    CouncilWorkLifecycleState {

    switch (action.type) {

      case "START":

        if (
          current !==
          "PENDING"
        ) {

          throw new Error(
            `Invalid CouncilWork transition: ${current} -> ACTIVE`,
          );

        }

        return "ACTIVE";


      case "REQUEST_FOUNDER_ACTION":

        if (
          current !==
          "ACTIVE"
        ) {

          throw new Error(
            `Invalid CouncilWork transition: ${current} -> WAITING_FOR_FOUNDER`,
          );

        }

        return "WAITING_FOR_FOUNDER";


      case "COMPLETE":

        if (
          current !==
            "ACTIVE"
          &&
          current !==
            "WAITING_FOR_FOUNDER"
        ) {

          throw new Error(
            `Invalid CouncilWork transition: ${current} -> COMPLETED`,
          );

        }

        return "COMPLETED";


      case "BLOCK":

        if (
          current ===
            "COMPLETED"
          ||
          current ===
            "BLOCKED"
        ) {

          throw new Error(
            `Invalid CouncilWork transition: ${current} -> BLOCKED`,
          );

        }

        return "BLOCKED";


      case "REOPEN":

        if (
          current !==
          "BLOCKED"
        ) {

          throw new Error(
            `Invalid CouncilWork transition: ${current} -> ACTIVE`,
          );

        }

        return "ACTIVE";

    }

  }

}