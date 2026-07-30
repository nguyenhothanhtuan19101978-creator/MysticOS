import type { FounderObservationEvent }
from "./FounderObservationEvent";


export class FounderAwarenessBuffer {


    private observations:
        FounderObservationEvent[] = [];


    add(
        event: FounderObservationEvent
    ): void {

        this.observations.push(event);
    }


    getAll():
        FounderObservationEvent[] {

        return this.observations;
    }


    clear(): void {

        this.observations = [];
    }
}
