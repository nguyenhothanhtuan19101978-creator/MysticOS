export type MotionState =
    | "DORMANT"
    | "BREATHING"
    | "AWAKENED"
    | "FLOWING";


export interface AutonomousMotionState {

    state: MotionState;

    pulse: number;

    energyFlow: boolean;

}


export const initialMotionState:
AutonomousMotionState =
{
    state:"BREATHING",

    pulse:1,

    energyFlow:true
};
