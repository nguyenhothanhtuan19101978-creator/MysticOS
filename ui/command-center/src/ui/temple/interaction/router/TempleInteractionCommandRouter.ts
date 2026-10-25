import type {
  TempleInteractionCommand,
  TempleCommandTarget,
} from "./TempleInteractionCommandRouterContract";

type Handler = (command: TempleInteractionCommand) => void;

class TempleInteractionCommandRouter {
  private handlers: Map<TempleCommandTarget, Handler> = new Map();

  register(
    target: TempleCommandTarget,

    handler: Handler,
  ) {
    this.handlers.set(
      target,

      handler,
    );

    return () => {
      this.handlers.delete(target);
    };
  }

  route(command: TempleInteractionCommand) {
    const handler = this.handlers.get(command.target);

    if (handler) {
      handler(command);
    }

    return command;
  }

  clear() {
    this.handlers.clear();
  }
}

export const templeInteractionCommandRouter =
  new TempleInteractionCommandRouter();
