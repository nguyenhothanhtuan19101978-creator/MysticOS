export type EventHandler =
  (...args: any[]) => void;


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
    ...args:any[]
  ){

    this.events[event]
      ?.forEach(
        handler=>handler(...args)
      );

  }


}


export const eventBus =
  new EventBus();