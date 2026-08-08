import type {
    WorldEventContract
} from "./WorldEventContract";


export interface WorldEventListener {

    (
        event: WorldEventContract
    ): void;

}



export class WorldEventBus {


    private listeners:
        WorldEventListener[] = [];



    subscribe(
        listener: WorldEventListener
    ): void {

        this.listeners.push(
            listener
        );
    }



    publish(
        event: WorldEventContract
    ): void {


        for (
            const listener
            of this.listeners
        ) {

            listener(event);

        }

    }



    clear(): void {

        this.listeners = [];

    }



    getSubscriberCount(): number {

        return this.listeners.length;

    }

}