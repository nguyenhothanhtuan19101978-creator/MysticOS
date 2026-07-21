import type { Message } from "./types";

type Handler = (payload?: unknown) => void;

class MessageBus {
  private handlers = new Map<string, Handler>();

  register(target: string, handler: Handler) {
    this.handlers.set(target, handler);
  }

  send(message: Message) {
    const handler = this.handlers.get(message.target);

    if (!handler) {
      console.warn(
        `Message target not found: ${message.target}`
      );
      return;
    }

    handler(message.payload);
  }

  listTargets() {
    return [...this.handlers.keys()];
  }
}

export const messageBus = new MessageBus();