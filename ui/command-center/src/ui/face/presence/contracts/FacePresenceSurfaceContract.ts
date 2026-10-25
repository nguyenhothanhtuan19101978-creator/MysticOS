/**
 * MCK-FACE-001.5
 *
 * Face Presence Surface Contract
 *
 * Responsibility:
 * Represents the visible presence state of MysticOS.
 *
 * Boundary:
 *
 * Reality / Presence Bridge
 *          ↓
 * Face Presence Surface
 *
 * No execution.
 * No runtime mutation.
 * No autonomous decision.
 */

export type FacePresenceState =
    | "VISIBLE"
    | "QUIET"
    | "ATTENTIVE"
    | "ACTIVE"
    | "OBSERVING";

export interface FacePresenceSurfaceContract {

    surfaceId: string;

    shellId: string;

    presenceId: string;

    state: FacePresenceState;

    visible: boolean;

    intensity: number;

    source:
        "MYSTICOS_PRESENCE_BRIDGE";

    constitutionBoundary:
        "preserved"
        | "violated";

}
