# ============================================================
# MCK-UI-REALITY-001.1
# MysticOS Sanctuary Interactive Surface
#
# Purpose:
#   Create visible interactive MysticOS Sanctuary foundation
#
# ============================================================

$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$ProjectRoot = Resolve-Path "$Root\.."

Write-Host ""
Write-Host "============================================"
Write-Host " MCK-UI-REALITY-001.1"
Write-Host " MysticOS Sanctuary Interactive Surface"
Write-Host "============================================"
Write-Host ""

function Ensure-Directory($path) {
    if (!(Test-Path $path)) {
        New-Item -ItemType Directory -Path $path -Force | Out-Null
        Write-Host "[DIR] $path"
    }
}

function Write-FileSafe($path, $content) {

    if (Test-Path $path) {
        Write-Host "[SKIP] Existing $path"
        return
    }

    $folder = Split-Path $path -Parent
    Ensure-Directory $folder

    $content | Set-Content `
        -Path $path `
        -Encoding UTF8

    Write-Host "[FILE] $path"
}


# ============================================================
# Paths
# ============================================================

$src = Join-Path $ProjectRoot "src"

$entityPath =
Join-Path $src "ui/mystic-space/entities"

$interactionPath =
Join-Path $src "ui/mystic-space/interaction"

$manifestPath =
Join-Path $ProjectRoot "architecture/manifests"


# ============================================================
# Mystic Temple Core Entity
# ============================================================

Write-FileSafe `
"$entityPath/MysticTempleState.ts" `
@'
export type MysticTempleState =
  | "dormant"
  | "awakening"
  | "active"
  | "focused";

export interface MysticTempleRuntimeState {
  state: MysticTempleState;
  focusTarget?: string;
  interactionEnabled: boolean;
}

export const defaultMysticTempleState:
MysticTempleRuntimeState = {
  state: "dormant",
  interactionEnabled: true
};
'@


Write-FileSafe `
"$entityPath/MysticTempleInteraction.ts" `
@'
export type MysticTempleInteraction =
  | "hover"
  | "select"
  | "focus"
  | "activate";

export interface MysticTempleInteractionEvent {
  type: MysticTempleInteraction;
  target: string;
  timestamp: number;
}
'@


Write-FileSafe `
"$entityPath/MysticTempleCore.tsx" `
@'
import React from "react";
import {
  defaultMysticTempleState
} from "./MysticTempleState";

export interface MysticTempleCoreProps {
  onActivate?: () => void;
}

export function MysticTempleCore(
  props: MysticTempleCoreProps
) {

  return (
    <group
      name="mystic-temple-core"
      onClick={() => props.onActivate?.()}
    >

      <mesh>
        <boxGeometry args={[2,0.5,2]} />
        <meshStandardMaterial
          emissive="#222244"
        />
      </mesh>

    </group>
  );
}
'@


# ============================================================
# Spatial Interaction Layer
# ============================================================

Write-FileSafe `
"$interactionPath/MysticSelectionState.ts" `
@'
export interface MysticSelectionState {
  selected?: string;
}

export const emptySelection:
MysticSelectionState = {};
'@


Write-FileSafe `
"$interactionPath/MysticFocusEvent.ts" `
@'
export interface MysticFocusEvent {
  target: string;
  reason:
    | "user"
    | "camera"
    | "attention";
}
'@


Write-FileSafe `
"$interactionPath/MysticSpatialInteractionController.ts" `
@'
import {
 MysticFocusEvent
} from "./MysticFocusEvent";

export class MysticSpatialInteractionController {

  focus(
    event: MysticFocusEvent
  ) {

    console.log(
      "[MysticOS Focus]",
      event
    );

  }

}
'@


# ============================================================
# Architecture Manifest
# ============================================================

Write-FileSafe `
"$manifestPath/mck-ui-reality-001-1-sanctuary-interactive-surface.manifest.json" `
@'
{
  "id": "MCK-UI-REALITY-001.1",
  "name": "MysticOS Sanctuary Interactive Surface",
  "status": "implemented",
  "layer": "ui-reality",
  "capabilities": [
    "temple-core-entity",
    "spatial-interaction",
    "camera-focus-bridge"
  ],
  "dependsOn": [
    "MCK-FACE-001.3.4"
  ]
}
'@


# ============================================================
# Finish
# ============================================================

Write-Host ""
Write-Host "============================================"
Write-Host " MCK-UI-REALITY-001.1 COMPLETE"
Write-Host "============================================"
Write-Host ""

Write-Host "Next:"
Write-Host "  npx tsc --noEmit"
Write-Host "  npm run build"