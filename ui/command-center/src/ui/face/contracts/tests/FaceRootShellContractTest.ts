import type {
    FaceRootShellContract
} from "../FaceRootShellContract";

const contract: FaceRootShellContract = {
    shellId: "mysticos-face-root-test",
    shellType: "MYSTICOS_FACE_ROOT",
    regions: [
        { regionId: "identity", type: "IDENTITY", visible: true, order: 1 },
        { regionId: "world", type: "WORLD", visible: true, order: 2 },
        { regionId: "presence", type: "PRESENCE", visible: true, order: 3 },
        { regionId: "status", type: "STATUS", visible: true, order: 4 }
    ],
    worldSurface: "LIVING_WORLD",
    constitutionBoundary: "preserved"
};

if (
    contract.shellType !== "MYSTICOS_FACE_ROOT" ||
    contract.worldSurface !== "LIVING_WORLD" ||
    contract.constitutionBoundary !== "preserved" ||
    contract.regions.length < 3
) {
    throw new Error("MCK-FACE-001.1 Contract Test FAILED");
}

console.log("MCK-FACE-001.1 Contract Test PASS", {
    shellId: contract.shellId,
    regions: contract.regions.map(region => region.type),
    worldSurface: contract.worldSurface,
    constitutionBoundary: contract.constitutionBoundary
});
