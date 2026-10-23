export type EventHandler =
  (...args: unknown[]) => void;


export class EventBus {

  private events:
  Record<string, EventHandler[]> = {};


  on(
    event:string,
    handler:EventHandler
  ){

    if(!this.events[event]){
      this.events[event]=[];
    }

    this.events[event].push(handler);

  }


  emit(
    event:string,
    ...args:unknown[]
  ){

    this.events[event]
      ?.forEach(
        handler=>handler(...args)
      );

  }


}


export const eventBus =
  new EventBus();
