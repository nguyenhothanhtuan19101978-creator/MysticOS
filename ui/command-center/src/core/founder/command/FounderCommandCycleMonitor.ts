export type CommandCycleStage =

    | "CREATED"

    | "VALIDATED"

    | "ROUTED"

    | "AUTHORIZED"

    | "DISPATCHED"

    | "COMPLETED"

    | "FAILED";



export interface CommandCycleEvent {

    commandId: string;

    stage: CommandCycleStage;

    timestamp: number;
}



export class FounderCommandCycleMonitor {



    private events:
        CommandCycleEvent[] = [];



    record(
        event: CommandCycleEvent
    ): void {


        this.events.push(
            event
        );
    }



    history():
        CommandCycleEvent[] {


        return this.events;
    }



    latest(
        commandId: string
    ):
        CommandCycleEvent | undefined {


        return this.events
            .filter(
                event =>
                    event.commandId === commandId
            )
            .at(-1);
    }
}
