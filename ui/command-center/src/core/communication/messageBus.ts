type Handler = (payload?: unknown) => void;

class MessageBus {
  private handlers = new Map<string, Handler>();

  register(target: string, handler: Handler) {
    this.handlers.set(target, handler);
  }

  send(message: {
    target: string;
    type: string;
    payload?: unknown;
  }) {
    const handler = this.handlers.get(message.target);

    if (handler) {
      handler(message.payload);
    }
  }
}

export const messageBus = new MessageBus();