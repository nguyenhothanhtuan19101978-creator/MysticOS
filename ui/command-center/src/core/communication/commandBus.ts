import type { Command } from "./commandTypes";

type CommandHandler = (payload?: unknown) => void;

class CommandBus {
  private handlers = new Map<string, CommandHandler>();

  register(name: string, handler: CommandHandler) {
    this.handlers.set(name, handler);
  }

  execute(command: Command) {
    const handler = this.handlers.get(command.name);

    if (!handler) {
      console.warn(
        `Unknown command: ${command.name}`
      );
      return;
    }

    handler(command.payload);
  }

  listCommands() {
    return [...this.handlers.keys()];
  }
}

export const commandBus = new CommandBus();