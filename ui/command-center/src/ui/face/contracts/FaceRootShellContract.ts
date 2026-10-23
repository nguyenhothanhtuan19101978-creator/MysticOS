import type {
    FaceRegionContract
} from "./FaceRegionContract";

/**
 * MCK-FACE-001.1
 *
 * MysticOS Face Root Shell Contract
 *
 * Defines the constitutional presentation boundary
 * of the MysticOS visual root shell.
 *
 * No runtime mutation.
 * No intelligence decisions.
 * No governance decisions.
 * No command execution.
 */

export interface FaceRootShellContract {
    shellId: string;
    shellType: "MYSTICOS_FACE_ROOT";
    regions: FaceRegionContract[];
    worldSurface: "LIVING_WORLD";
    constitutionBoundary: "preserved" | "violated";
}
