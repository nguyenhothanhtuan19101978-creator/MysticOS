import {
  runtimeEventStream
} from "../../events/RuntimeEventStream";

import {
  strategicPlanningWorldStateProjectionProvider
} from "./StrategicPlanningWorldStateProjectionProvider";

import type {
  StrategicPlanningWorldStateProjection
} from "./StrategicPlanningWorldStateProjectionContract";

export type StrategicPlanningProjectionListener =
  (
    projection: StrategicPlanningWorldStateProjection
  ) => void;

export class StrategicPlanningWorldStateProjectionSignal {

  private listeners:
    StrategicPlanningProjectionListener[] = [];

  private unsubscribeRuntime:
    (() => void) | undefined;

  private started = false;

  subscribe(
    listener: StrategicPlanningProjectionListener
  ): () => void {

    this.listeners.push(listener);

    this.start();

    listener(
      this.getSnapshot()
    );

    return () => {

      this.listeners =
        this.listeners.filter(
          item => item !== listener
        );

      this.stopIfUnused();
    };
  }

  getSnapshot():
    StrategicPlanningWorldStateProjection {

    return strategicPlanningWorldStateProjectionProvider.project();
  }

  private start(): void {

    if(this.started) {
      return;
    }

    this.started = true;

    this.unsubscribeRuntime =
      runtimeEventStream.subscribe(
        () => {

          const projection =
            this.getSnapshot();

          this.listeners.forEach(
            listener => listener(projection)
          );
        }
      );
  }

  private stopIfUnused(): void {

    if(this.listeners.length > 0) {
      return;
    }

    if(this.unsubscribeRuntime) {

      this.unsubscribeRuntime();

      this.unsubscribeRuntime =
        undefined;
    }

    this.started = false;
  }
}

export const strategicPlanningWorldStateProjectionSignal =
  new StrategicPlanningWorldStateProjectionSignal();
