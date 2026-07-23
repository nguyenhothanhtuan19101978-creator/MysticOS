import type {
  EventListener
} from "./EventListener";


export class EventRegistry {


  private listeners:
    EventListener[] = [];



  register(
    listener: EventListener
  ) {

    this.listeners.push(
      listener
    );

  }



  getListeners(
    event:string
  ) {

    return this.listeners
      .filter(
        item =>
          item.event === event
      );

  }

}