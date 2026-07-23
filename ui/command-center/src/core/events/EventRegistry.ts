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



  unregister(
    event:string
  ) {

    this.listeners =
      this.listeners.filter(
        item =>
          item.event !== event
      );

  }



  get(
    event:string
  ) {

    return this.listeners.filter(
      item =>
        item.event === event
    );

  }


}