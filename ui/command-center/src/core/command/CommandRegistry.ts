import type { Command } from "./Command";

export class CommandRegistry {
  private commands = new Map<string, Command>();

  register(command: Command) {
    this.commands.set(command.id, command);
  }

  get(id: string) {
    return this.commands.get(id);
  }
}