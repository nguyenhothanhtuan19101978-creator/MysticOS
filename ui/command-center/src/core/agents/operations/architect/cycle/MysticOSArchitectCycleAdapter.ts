import {
    MysticOSArchitectClosedLoopCycleCoordinator
} from "./MysticOSArchitectClosedLoopCycleCoordinator";

export class MysticOSArchitectCycleAdapter {

    private readonly coordinator:
        MysticOSArchitectClosedLoopCycleCoordinator;

    constructor(){

        this.coordinator =
            new MysticOSArchitectClosedLoopCycleCoordinator();

    }

    run(input:any){

        return this.coordinator.coordinate(
            input
        );

    }

}
