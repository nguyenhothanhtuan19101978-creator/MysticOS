# ================================================================
# MCK-UI-INTERACTION-006.1
# MysticOS Interactive Control Surface
#
# Purpose:
#   Establish the first real interactive-control layer for MysticOS.
#
# Architecture:
#
#   Interactive Control Surface
#              |
#              v
#      Interaction Controller
#              |
#       +------+------+
#       |      |      |
#    Select  Focus  Action
#       |      |      |
#       +------+------+
#              |
#              v
#       MysticOS Runtime
#
# Governance:
#   UI interaction MUST remain declarative.
#   Interaction MUST NOT directly mutate world state.
#   Runtime actions are emitted as events.
#
# ================================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host " MCK-UI-INTERACTION-006.1" -ForegroundColor Cyan
Write-Host " MysticOS Interactive Control Surface" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# ----------------------------------------------------------------
# ROOT
# ----------------------------------------------------------------

$Root = Get-Location

$UiRoot = Join-Path $Root "src\ui"
$InteractionRoot = Join-Path $UiRoot "interaction"

$ContractsRoot = Join-Path $InteractionRoot "contracts"
$RuntimeRoot = Join-Path $InteractionRoot "runtime"
$ComponentsRoot = Join-Path $InteractionRoot "components"
$TestsRoot = Join-Path $InteractionRoot "tests"

Write-Host "ROOT:" $Root
Write-Host ""

# ----------------------------------------------------------------
# DIRECTORIES
# ----------------------------------------------------------------

$Directories = @(
    $InteractionRoot,
    $ContractsRoot,
    $RuntimeRoot,
    $ComponentsRoot,
    $TestsRoot
)

foreach ($Directory in $Directories) {

    if (-not (Test-Path $Directory)) {

        New-Item `
            -ItemType Directory `
            -Path $Directory `
            -Force |
            Out-Null

        Write-Host "CREATED DIR:" $Directory -ForegroundColor Green
    }
    else {

        Write-Host "EXISTS DIR :" $Directory -ForegroundColor DarkGray
    }
}

# ----------------------------------------------------------------
# CONTRACT
# ----------------------------------------------------------------

$ContractFile = Join-Path `
    $ContractsRoot `
    "MysticOSInteractiveControlContract.ts"

$ContractContent = @'
/**
 * MCK-UI-INTERACTION-006.1
 *
 * MysticOS Interactive Control Contract
 *
 * Constitution-first rule:
 *
 * The UI emits interaction intent.
 * The UI does not directly mutate runtime/world state.
 */

export type MysticOSInteractionControlId =
  | "temple"
  | "founder"
  | "reality"
  | "intelligence"
  | "governance";

export type MysticOSInteractionControlKind =
  | "navigation"
  | "command"
  | "observation"
  | "system";

export type MysticOSInteractionPhase =
  | "idle"
  | "hover"
  | "focus"
  | "pressed"
  | "selected"
  | "disabled";

export type MysticOSInteractionAction =
  | "select"
  | "focus"
  | "activate"
  | "observe"
  | "command";

export interface MysticOSInteractiveControlDefinition {
  readonly id: MysticOSInteractionControlId;
  readonly label: string;
  readonly kind: MysticOSInteractionControlKind;
  readonly action: MysticOSInteractionAction;
  readonly enabled: boolean;
  readonly description?: string;
}

export interface MysticOSInteractionEvent {
  readonly controlId: MysticOSInteractionControlId;
  readonly action: MysticOSInteractionAction;
  readonly phase: MysticOSInteractionPhase;
  readonly timestamp: number;
}

export interface MysticOSInteractionSelectionState {
  readonly selectedControlId:
    | MysticOSInteractionControlId
    | null;

  readonly focusedControlId:
    | MysticOSInteractionControlId
    | null;

  readonly hoveredControlId:
    | MysticOSInteractionControlId
    | null;
}

export interface MysticOSInteractiveControlSurfaceContract {

  readonly controls:
    readonly MysticOSInteractiveControlDefinition[];

  readonly state:
    MysticOSInteractionSelectionState;

  readonly dispatch:
    (event: MysticOSInteractionEvent) => void;
}
'@

Set-Content `
    -Path $ContractFile `
    -Value $ContractContent `
    -Encoding UTF8

Write-Host "CREATED:" $ContractFile -ForegroundColor Green

# ----------------------------------------------------------------
# CONTROLLER
# ----------------------------------------------------------------

$ControllerFile = Join-Path `
    $RuntimeRoot `
    "MysticOSInteractionController.ts"

$ControllerContent = @'
/**
 * MCK-UI-INTERACTION-006.1
 *
 * MysticOS Interaction Controller
 *
 * Responsibilities:
 *   - selection state
 *   - focus state
 *   - hover state
 *   - action dispatch
 *
 * It intentionally does NOT mutate:
 *   - world state
 *   - civilization state
 *   - governance state
 *   - intelligence state
 *   - runtime state
 *
 * It only emits interaction events.
 */

import type {
  MysticOSInteractionControlId,
  MysticOSInteractionEvent,
  MysticOSInteractionPhase,
  MysticOSInteractionSelectionState,
} from "../contracts/MysticOSInteractiveControlContract";

export type MysticOSInteractionListener =
  (event: MysticOSInteractionEvent) => void;

export class MysticOSInteractionController {

  private state: MysticOSInteractionSelectionState = {
    selectedControlId: null,
    focusedControlId: null,
    hoveredControlId: null,
  };

  private listeners = new Set<MysticOSInteractionListener>();

  public getState(): MysticOSInteractionSelectionState {
    return {
      ...this.state,
    };
  }

  public subscribe(
    listener: MysticOSInteractionListener,
  ): () => void {

    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  }

  public hover(
    controlId: MysticOSInteractionControlId,
  ): void {

    this.state = {
      ...this.state,
      hoveredControlId: controlId,
    };

    this.emit(
      controlId,
      "observe",
      "hover",
    );
  }

  public focus(
    controlId: MysticOSInteractionControlId,
  ): void {

    this.state = {
      ...this.state,
      focusedControlId: controlId,
    };

    this.emit(
      controlId,
      "focus",
      "focus",
    );
  }

  public select(
    controlId: MysticOSInteractionControlId,
  ): void {

    this.state = {
      ...this.state,
      selectedControlId: controlId,
    };

    this.emit(
      controlId,
      "select",
      "selected",
    );
  }

  public activate(
    controlId: MysticOSInteractionControlId,
  ): void {

    this.state = {
      ...this.state,
      selectedControlId: controlId,
    };

    this.emit(
      controlId,
      "activate",
      "pressed",
    );
  }

  public clearHover(): void {

    this.state = {
      ...this.state,
      hoveredControlId: null,
    };
  }

  public clearFocus(): void {

    this.state = {
      ...this.state,
      focusedControlId: null,
    };
  }

  public clearSelection(): void {

    this.state = {
      ...this.state,
      selectedControlId: null,
    };
  }

  private emit(
    controlId: MysticOSInteractionControlId,
    action: MysticOSInteractionEvent["action"],
    phase: MysticOSInteractionPhase,
  ): void {

    const event: MysticOSInteractionEvent = {
      controlId,
      action,
      phase,
      timestamp: Date.now(),
    };

    for (const listener of this.listeners) {
      listener(event);
    }
  }
}
'@

Set-Content `
    -Path $ControllerFile `
    -Value $ControllerContent `
    -Encoding UTF8

Write-Host "CREATED:" $ControllerFile -ForegroundColor Green

# ----------------------------------------------------------------
# CONTROL DEFINITIONS
# ----------------------------------------------------------------

$DefinitionsFile = Join-Path `
    $RuntimeRoot `
    "MysticOSInteractiveControlDefinitions.ts"

$DefinitionsContent = @'
/**
 * MCK-UI-INTERACTION-006.1
 *
 * Canonical MysticOS interactive controls.
 */

import type {
  MysticOSInteractiveControlDefinition,
} from "../contracts/MysticOSInteractiveControlContract";

export const MYSTICOS_INTERACTIVE_CONTROLS:
  readonly MysticOSInteractiveControlDefinition[] = [

  {
    id: "temple",
    label: "Temple",
    kind: "navigation",
    action: "select",
    enabled: true,
    description:
      "MysticOS Temple interaction surface.",
  },

  {
    id: "founder",
    label: "Founder",
    kind: "command",
    action: "command",
    enabled: true,
    description:
      "Founder command interaction surface.",
  },

  {
    id: "reality",
    label: "Reality",
    kind: "observation",
    action: "observe",
    enabled: true,
    description:
      "MysticOS reality observation surface.",
  },

  {
    id: "intelligence",
    label: "Intelligence",
    kind: "system",
    action: "observe",
    enabled: true,
    description:
      "MysticOS intelligence interaction surface.",
  },

  {
    id: "governance",
    label: "Governance",
    kind: "system",
    action: "command",
    enabled: true,
    description:
      "MysticOS governance interaction surface.",
  },
];
'@

Set-Content `
    -Path $DefinitionsFile `
    -Value $DefinitionsContent `
    -Encoding UTF8

Write-Host "CREATED:" $DefinitionsFile -ForegroundColor Green

# ----------------------------------------------------------------
# REACT SURFACE
# ----------------------------------------------------------------

$SurfaceFile = Join-Path `
    $ComponentsRoot `
    "MysticOSInteractiveControlSurface.tsx"

$SurfaceContent = @'
/**
 * MCK-UI-INTERACTION-006.1
 *
 * MysticOS Interactive Control Surface
 */

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  MysticOSInteractionController,
} from "../runtime/MysticOSInteractionController";

import {
  MYSTICOS_INTERACTIVE_CONTROLS,
} from "../runtime/MysticOSInteractiveControlDefinitions";

import type {
  MysticOSInteractionEvent,
  MysticOSInteractionSelectionState,
} from "../contracts/MysticOSInteractiveControlContract";

export interface MysticOSInteractiveControlSurfaceProps {

  readonly controller?:
    MysticOSInteractionController;

  readonly onInteraction?:
    (event: MysticOSInteractionEvent) => void;
}

export function MysticOSInteractiveControlSurface(
  props: MysticOSInteractiveControlSurfaceProps,
) {

  const controller = useMemo(
    () =>
      props.controller ??
      new MysticOSInteractionController(),
    [props.controller],
  );

  const [state, setState] =
    useState<MysticOSInteractionSelectionState>(
      controller.getState(),
    );

  useEffect(() => {

    const unsubscribe =
      controller.subscribe(
        (event) => {

          setState(
            controller.getState(),
          );

          props.onInteraction?.(
            event,
          );
        },
      );

    return unsubscribe;

  }, [controller, props.onInteraction]);

  return (
    <section
      data-mystic-ui="interactive-control-surface"
      aria-label="MysticOS Interactive Control Surface"
    >

      <div
        data-mystic-ui="interactive-control-list"
      >

        {MYSTICOS_INTERACTIVE_CONTROLS.map(
          (control) => {

            const selected =
              state.selectedControlId ===
              control.id;

            const focused =
              state.focusedControlId ===
              control.id;

            const hovered =
              state.hoveredControlId ===
              control.id;

            const phase =
              selected
                ? "selected"
                : focused
                  ? "focus"
                  : hovered
                    ? "hover"
                    : "idle";

            return (
              <button
                key={control.id}
                type="button"
                disabled={!control.enabled}
                data-control-id={control.id}
                data-control-kind={control.kind}
                data-interaction-phase={phase}
                aria-pressed={selected}
                aria-label={control.label}
                title={control.description}
                onMouseEnter={() =>
                  controller.hover(
                    control.id,
                  )
                }
                onMouseLeave={() =>
                  controller.clearHover()
                }
                onFocus={() =>
                  controller.focus(
                    control.id,
                  )
                }
                onBlur={() =>
                  controller.clearFocus()
                }
                onClick={() =>
                  controller.activate(
                    control.id,
                  )
                }
              >
                {control.label}
              </button>
            );
          },
        )}

      </div>

    </section>
  );
}

export default MysticOSInteractiveControlSurface;
'@

Set-Content `
    -Path $SurfaceFile `
    -Value $SurfaceContent `
    -Encoding UTF8

Write-Host "CREATED:" $SurfaceFile -ForegroundColor Green

# ----------------------------------------------------------------
# BARREL EXPORT
# ----------------------------------------------------------------

$IndexFile = Join-Path `
    $InteractionRoot `
    "index.ts"

$IndexContent = @'
export * from "./contracts/MysticOSInteractiveControlContract";

export * from "./runtime/MysticOSInteractionController";

export * from "./runtime/MysticOSInteractiveControlDefinitions";

export * from "./components/MysticOSInteractiveControlSurface";
'@

Set-Content `
    -Path $IndexFile `
    -Value $IndexContent `
    -Encoding UTF8

Write-Host "CREATED:" $IndexFile -ForegroundColor Green

# ----------------------------------------------------------------
# TEST
# ----------------------------------------------------------------

$TestFile = Join-Path `
    $TestsRoot `
    "MysticOSInteractionController.test.ts"

$TestContent = @'
/**
 * MCK-UI-INTERACTION-006.1
 *
 * MysticOS Interaction Controller Tests
 */

import {
  describe,
  expect,
  it,
} from "vitest";

import {
  MysticOSInteractionController,
} from "../runtime/MysticOSInteractionController";

describe(
  "MysticOSInteractionController",
  () => {

    it(
      "starts with an empty interaction state",
      () => {

        const controller =
          new MysticOSInteractionController();

        expect(
          controller.getState(),
        ).toEqual({
          selectedControlId: null,
          focusedControlId: null,
          hoveredControlId: null,
        });
      },
    );

    it(
      "tracks hover state",
      () => {

        const controller =
          new MysticOSInteractionController();

        controller.hover(
          "temple",
        );

        expect(
          controller.getState().hoveredControlId,
        ).toBe("temple");
      },
    );

    it(
      "tracks focus state",
      () => {

        const controller =
          new MysticOSInteractionController();

        controller.focus(
          "founder",
        );

        expect(
          controller.getState().focusedControlId,
        ).toBe("founder");
      },
    );

    it(
      "tracks selection state",
      () => {

        const controller =
          new MysticOSInteractionController();

        controller.select(
          "reality",
        );

        expect(
          controller.getState().selectedControlId,
        ).toBe("reality");
      },
    );

    it(
      "emits interaction events",
      () => {

        const controller =
          new MysticOSInteractionController();

        const events: unknown[] = [];

        controller.subscribe(
          (event) => {
            events.push(event);
          },
        );

        controller.activate(
          "intelligence",
        );

        expect(
          events.length,
        ).toBe(1);

        expect(
          events[0],
        ).toMatchObject({
          controlId: "intelligence",
          action: "activate",
          phase: "pressed",
        });
      },
    );

    it(
      "does not mutate runtime state directly",
      () => {

        const controller =
          new MysticOSInteractionController();

        controller.activate(
          "governance",
        );

        const state =
          controller.getState();

        expect(
          state.selectedControlId,
        ).toBe("governance");

        expect(
          Object.keys(state),
        ).toEqual([
          "selectedControlId",
          "focusedControlId",
          "hoveredControlId",
        ]);
      },
    );

  },
);
'@

Set-Content `
    -Path $TestFile `
    -Value $TestContent `
    -Encoding UTF8

Write-Host "CREATED:" $TestFile -ForegroundColor Green

# ----------------------------------------------------------------
# VALIDATION
# ----------------------------------------------------------------

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host " VALIDATION" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

$RequiredFiles = @(
    $ContractFile,
    $ControllerFile,
    $DefinitionsFile,
    $SurfaceFile,
    $IndexFile,
    $TestFile
)

$ValidationFailed = $false

foreach ($File in $RequiredFiles) {

    if (Test-Path $File) {

        $Length = (Get-Item $File).Length

        if ($Length -gt 0) {

            Write-Host `
                "PASS:" `
                $File `
                "("$Length" bytes)" `
                -ForegroundColor Green
        }
        else {

            Write-Host `
                "FAIL: EMPTY FILE" `
                $File `
                -ForegroundColor Red

            $ValidationFailed = $true
        }
    }
    else {

        Write-Host `
            "FAIL: MISSING FILE" `
            $File `
            -ForegroundColor Red

        $ValidationFailed = $true
    }
}

# ----------------------------------------------------------------
# TYPESCRIPT CHECK
# ----------------------------------------------------------------

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host " TYPESCRIPT CHECK" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

if (Test-Path "package.json") {

    Write-Host "Running: npx tsc --noEmit" -ForegroundColor Yellow

    npx tsc --noEmit

    if ($LASTEXITCODE -ne 0) {

        Write-Host ""
        Write-Host `
            "MCK-UI-INTERACTION-006.1 TYPECHECK FAILED" `
            -ForegroundColor Red

        exit $LASTEXITCODE
    }

    Write-Host ""
    Write-Host `
        "MCK-UI-INTERACTION-006.1 TYPECHECK PASS" `
        -ForegroundColor Green
}
else {

    Write-Host `
        "WARNING: package.json not found; TypeScript check skipped." `
        -ForegroundColor Yellow
}

# ----------------------------------------------------------------
# TEST CHECK
# ----------------------------------------------------------------

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host " INTERACTION TEST" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

if (Test-Path "package.json") {

    $PackageJson =
        Get-Content `
            "package.json" `
            -Raw |
        ConvertFrom-Json

    $HasVitest =
        $false

    if ($PackageJson.devDependencies) {

        if ($PackageJson.devDependencies.vitest) {
            $HasVitest = $true
        }
    }

    if ($PackageJson.dependencies) {

        if ($PackageJson.dependencies.vitest) {
            $HasVitest = $true
        }
    }

    if ($HasVitest) {

        Write-Host `
            "Running Vitest for interaction controller..." `
            -ForegroundColor Yellow

        npx vitest run `
            "src/ui/interaction/tests/MysticOSInteractionController.test.ts"

        if ($LASTEXITCODE -ne 0) {

            Write-Host ""
            Write-Host `
                "MCK-UI-INTERACTION-006.1 TEST FAILED" `
                -ForegroundColor Red

            exit $LASTEXITCODE
        }

        Write-Host ""
        Write-Host `
            "MCK-UI-INTERACTION-006.1 TEST PASS" `
            -ForegroundColor Green
    }
    else {

        Write-Host `
            "WARNING: Vitest not detected; test execution skipped." `
            -ForegroundColor Yellow
    }
}

# ----------------------------------------------------------------
# GIT DIFF CHECK
# ----------------------------------------------------------------

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host " DIFF CHECK" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

if (Get-Command git -ErrorAction SilentlyContinue) {

    git diff --check

    if ($LASTEXITCODE -ne 0) {

        Write-Host `
            "MCK-UI-INTERACTION-006.1 DIFF CHECK FAILED" `
            -ForegroundColor Red

        exit $LASTEXITCODE
    }

    Write-Host `
        "MCK-UI-INTERACTION-006.1 DIFF CHECK PASS" `
        -ForegroundColor Green
}

# ----------------------------------------------------------------
# FINAL REPORT
# ----------------------------------------------------------------

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host " MCK-UI-INTERACTION-006.1 COMPLETE" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Interactive Control Surface:" -ForegroundColor White
Write-Host "  Temple"
Write-Host "  Founder"
Write-Host "  Reality"
Write-Host "  Intelligence"
Write-Host "  Governance"
Write-Host ""

Write-Host "Interaction states:" -ForegroundColor White
Write-Host "  idle"
Write-Host "  hover"
Write-Host "  focus"
Write-Host "  pressed"
Write-Host "  selected"
Write-Host "  disabled"
Write-Host ""

Write-Host "Interaction events:" -ForegroundColor White
Write-Host "  select"
Write-Host "  focus"
Write-Host "  activate"
Write-Host "  observe"
Write-Host "  command"
Write-Host ""

Write-Host "Governance boundary:" -ForegroundColor White
Write-Host "  UI emits intent."
Write-Host "  Controller owns interaction state."
Write-Host "  Runtime remains authoritative."
Write-Host "  No direct world mutation."
Write-Host ""

if ($ValidationFailed) {

    Write-Host `
        "MCK-UI-INTERACTION-006.1 VALIDATION FAILED" `
        -ForegroundColor Red

    exit 1
}

Write-Host `
    "MCK-UI-INTERACTION-006.1: PASS" `
    -ForegroundColor Green

Write-Host ""