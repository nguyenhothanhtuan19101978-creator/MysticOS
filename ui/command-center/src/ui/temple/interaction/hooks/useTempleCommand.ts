import { MysticOSUserCommandInputBridge } from "../../../../core/ui/interaction/command/MysticOSUserCommandInputBridge";

const bridge = new MysticOSUserCommandInputBridge();

export function useTempleCommand() {
  return function executeTempleCommand(target: string) {
    return bridge.receive(
      "OPEN",

      target,

      "TEMPLE_COMMAND_SURFACE",
    );
  };
}
