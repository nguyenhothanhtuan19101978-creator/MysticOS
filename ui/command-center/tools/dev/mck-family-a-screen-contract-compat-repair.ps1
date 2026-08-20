$ErrorActionPreference = "Stop"

$Root = Resolve-Path "$PSScriptRoot\..\..\"

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "MCK-FAMILY-A SCREEN CONTRACT COMPAT REPAIR" -ForegroundColor Cyan
Write-Host "Root: $Root"
Write-Host "==================================================" -ForegroundColor Cyan


# --------------------------------------------------
# ContextSurfaceContract
# --------------------------------------------------

$contextFile =
Join-Path $Root `
"src/core/ui/screen/ContextSurfaceContract.ts"


if(Test-Path $contextFile)
{

$content = Get-Content `
$contextFile `
-Raw `
-Encoding UTF8


$content =
$content.Replace(
'id:
    "default-world"',
'id:
    "mysticos-world"'
)


$content =
$content.Replace(
'source:
    ContextSource;',
'source:
    ContextSource | null;'
)


$content =
$content.Replace(
'source:
    ContextSource.SYSTEM,

  id:
    null,',
'source:
    null,

  id:
    null,'
)


# replace createContextLocation signature

$old = @'
export function createContextLocation(
  type:
    | ContextLocationType
    | string =
      ContextLocationType.NONE,

  source:
    | ContextSource
    | string =
      ContextSource.SYSTEM,

  label =
    "NONE",

  id =
    "context-location",
):
  ContextLocationContract {
'@


$new = @'
export function createContextLocation(

  type:
    | ContextLocationType
    | string =
      ContextLocationType.NONE,

  id =
    "context-location",

  label =
    "NONE",

  source:
    | ContextSource
    | string =
      ContextSource.SYSTEM,

):
ContextLocationContract {
'@


$content =
$content.Replace(
$old,
$new
)



# replace createContextFocus

$oldFocus = @'
export function createContextFocus(

  type:
    ContextFocusType =
      ContextFocusType.NONE,

  label:
    string | null =
      null,

  source:
    ContextSource =
      ContextSource.SYSTEM,

  id:
    string | null =
      null,

):
  ContextFocusContract {
'@


$newFocus = @'
export function createContextFocus(

  type:
    ContextFocusType =
      ContextFocusType.NONE,

  id:
    string | null =
      null,

  label:
    string | null =
      null,

  source:
    ContextSource | null =
      null,

):
ContextFocusContract {
'@


$content =
$content.Replace(
$oldFocus,
$newFocus
)


Set-Content `
$contextFile `
$content `
-Encoding UTF8


Write-Host "[OK] ContextSurfaceContract repaired"
}



# --------------------------------------------------
# MainScreenCompositionContract
# --------------------------------------------------

$mainFile =
Join-Path $Root `
"src/core/ui/screen/MainScreenCompositionContract.ts"


if(Test-Path $mainFile)
{

$content =
Get-Content `
$mainFile `
-Raw `
-Encoding UTF8


$content =
$content.Replace(
'export const MAIN_SCREEN_COMPOSITION_ID =
  "MCK-UI-SCREEN-001.1" as const;',
@'
export const MAIN_SCREEN_CONTRACT_ID =
  "MCK-UI-SCREEN-001.1" as const;


export const MAIN_SCREEN_COMPOSITION_ID =
  "mystic-os.main-screen-composition" as const;
'@
)


Set-Content `
$mainFile `
$content `
-Encoding UTF8


Write-Host "[OK] MainScreenCompositionContract repaired"

}



Write-Host "==================================================" -ForegroundColor Green
Write-Host "REPAIR COMPLETE"
Write-Host "==================================================" -ForegroundColor Green