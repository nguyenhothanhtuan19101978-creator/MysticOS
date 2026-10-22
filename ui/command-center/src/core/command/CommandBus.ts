import type { Command } from "./Command";

export class CommandBus {
  execute(command: Command) {
    return command.execute();
  }
}
