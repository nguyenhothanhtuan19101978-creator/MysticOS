import type { MysticEyeSignal }
from "./MysticEyeObservationGateway";


export class MysticEyeEventStream {


    private listeners:
        Array<(signal: MysticEyeSignal) => void> = [];


    subscribe(
        listener:
            (signal: MysticEyeSignal) => void
    ): void {

        this.listeners.push(
            listener
        );
    }


    emit(
        signal: MysticEyeSignal
    ): void {


        this.listeners.forEach(
            listener =>
                listener(signal)
        );
    }
}
