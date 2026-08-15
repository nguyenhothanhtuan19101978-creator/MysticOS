import {
    commandExperience
} from "../../../core/experience/command/CommandExperience";

import {
    TempleShell
} from "../../temple/components/TempleShell";

import {
    resolveMysticTempleVisualState
} from "../temple/shell/runtime/MysticTempleVisualState";

export function SpatialTempleShellSurface() {

    const temple =
        commandExperience.getCommandView();

    const visualState =
        resolveMysticTempleVisualState(
            temple.state
        );

    return (
        <div
            data-spatial-surface="temple-shell"
            style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: "min(720px, 60vw)",
                height: "min(520px, 60vh)",
                transform: "translate(-50%, -50%)",
                zIndex: 10,
                overflow: "hidden",
                pointerEvents: "auto"
            }}
        >
            <TempleShell
                title={temple.title}
                state={temple.state}
                visualState={visualState}
            >
                <div
                    style={{
                        width: "100%",
                        height: "100%"
                    }}
                />
            </TempleShell>
        </div>
    );
}
