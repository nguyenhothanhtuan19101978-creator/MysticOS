export interface FounderShellEvent {

    type: string;

    payload: unknown;

    timestamp: number;
}


export class FounderShellEventBus {

    private events: FounderShellEvent[] = [];

    emit(
        event: FounderShellEvent
    ): void {

        this.events.push(event);
    }


    history(): FounderShellEvent[] {

        return this.events;
    }
}
