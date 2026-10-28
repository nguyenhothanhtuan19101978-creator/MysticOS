import {
    MysticTempleShellRuntime
} from "./MysticTempleShellRuntime";

export type MysticTempleVisualState =
    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "ALERT";

const shellRuntime =
    new MysticTempleShellRuntime();

export function resolveMysticTempleVisualState(
    state: string
): MysticTempleVisualState {

    switch (state.toUpperCase()) {

        case "ALERT":
        case "ERROR":
        case "EXCEPTION":
            return "ALERT";

        case "FOCUS":
        case "AWAKENING":
        case "AWAKENING_SHELL":
            return "FOCUS";

        case "ACTIVE":
        case "MANIFESTED":
        case "MANIFESTED_SHELL":
            return "ACTIVE";

        default:
            return "IDLE";
    }
}

export function resolveMysticTempleShellPresence(
    visualState: MysticTempleVisualState
) {

    const presence =
        visualState === "IDLE"
            ? 0.25
            : visualState === "FOCUS"
                ? 0.6
                : visualState === "ACTIVE"
                    ? 0.85
                    : 1;

    return shellRuntime.manifest(
        presence,
        presence
    );
}