import type { ProjectContinuityState } 
    from "../state/ProjectContinuityState";


export interface ProjectContinuityContract {

    capture(): ProjectContinuityState;


    validate(
        state: ProjectContinuityState
    ): boolean;


    restore(
        state: ProjectContinuityState
    ): void;

}