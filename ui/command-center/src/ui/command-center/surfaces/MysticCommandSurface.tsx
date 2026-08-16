import "./mystic-command-surface.css";
import { RealityStatusPanel } from "./RealityStatusPanel";
import { PresencePanel } from "./PresencePanel";
import { CommandActionPanel } from "./CommandActionPanel";

export function MysticCommandSurface() {
    return (
        <section
            className="mystic-command-surface"
            data-reality="living-command"
        >
            <RealityStatusPanel />

            <PresencePanel />

            <CommandActionPanel />
        </section>
    );
}
