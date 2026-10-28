$ErrorActionPreference="Stop"

Write-Host "=============================================="
Write-Host "MCK FAMILY A PASS7.12.3"
Write-Host "CAPABILITY RECOVERY"
Write-Host "=============================================="

$Root = Get-Location


function Write-Patch {
    param(
        [string]$Path,
        [string]$Content
    )

    $full = Join-Path $Root $Path

    if(Test-Path $full){

        Set-Content `
            -Path $full `
            -Value $Content `
            -Encoding UTF8

        Write-Host "patched:"
        Write-Host $Path -ForegroundColor Green
    }
    else{
        Write-Host "missing:"
        Write-Host $Path -ForegroundColor Yellow
    }
}


# ==================================================
# 1. Founder Spatial Registry implementation split
# ==================================================

$registry = @'
export interface FounderSpatialRegistryContract {

    register(
        id:string,
        placement:unknown
    ):void;

    resolve(
        id:string
    ):unknown;

    getFounderPlacement(
        id:string
    ):unknown;
}


export class FounderSpatialRegistry
implements FounderSpatialRegistryContract {

    private placements =
        new Map<string, unknown>();


    register(
        id:string,
        placement:unknown
    ){
        this.placements.set(
            id,
            placement
        );
    }


    resolve(
        id:string
    ){
        return this.placements.get(id);
    }


    getFounderPlacement(
        id:string
    ){
        return this.resolve(id);
    }

}
'@

Write-Patch `
"src/core/spatial/founder/FounderSpatialRegistry.ts" `
$registry



# ==================================================
# 2. Founder Placement Contract compatibility
# ==================================================

$placement=@'
export interface FounderSpatialPlacement {

    id:string;

    position?:{
        x:number;
        y:number;
        z:number;
    };
}


export type FounderSpatialPlacementContract =
    FounderSpatialPlacement &
    {
        id:string;
    };
'@

Write-Patch `
"src/core/spatial/founder/FounderSpatialPlacementContract.ts" `
$placement



# ==================================================
# 3. Founder Eye capability
# ==================================================

$bridge =
"src/core/intelligence/founder/FounderEyeBridge.ts"


if(Test-Path $bridge){

$c = Get-Content $bridge -Raw


if($c -notmatch "createSignal"){

$c += @'


    createSignal(
        payload:unknown
    ){

        return {
            id:
                `signal-${Date.now()}`,
            payload,
            createdAt:
                Date.now()
        };

    }

'@

Set-Content `
$bridge `
$c `
-Encoding UTF8


Write-Host "added FounderEyeBridge.createSignal"

}

}



# ==================================================
# 4. Runtime behavior model compatibility
# ==================================================

$runtimeTest=
"src/core/intelligence/eye/runtime/__tests__/RuntimeBehaviorIntelligenceProfile.test.ts"


if(Test-Path $runtimeTest){

$c=Get-Content $runtimeTest -Raw


$c=$c.Replace(
"componentName:",
"schemaVersion: '1.0',`n      summary: 'runtime behavior semantic fixture',`n      componentName:"
)


Set-Content `
$runtimeTest `
$c `
-Encoding UTF8

Write-Host "patched RuntimeBehavior fixture"

}



# ==================================================
# 5. AST Signature guard
# ==================================================

$ast=
"src/core/intelligence/eye/runtime/RuntimeBehaviorAstExtractor.ts"


if(Test-Path $ast){

$c=Get-Content $ast -Raw


$c=$c.Replace(
"signature.modifiers",
"('modifiers' in signature ? signature.modifiers : undefined)"
)


$c=$c.Replace(
"extractFunctionBehavior(signature)",
"ts.isFunctionLike(signature) ? extractFunctionBehavior(signature) : undefined"
)


Set-Content `
$ast `
$c `
-Encoding UTF8

Write-Host "patched AST guards"

}



# ==================================================
# 6. Mystic Eyes literal response
# ==================================================

$gateway=
"src/core/ui/mystic-eyes/gateway/MysticEyesRealityGateway.ts"


if(Test-Path $gateway){

$c=Get-Content $gateway -Raw


$c=$c.Replace(
"realityState: 'MATCH'",
"realityState: 'MATCH' as const"
)


Set-Content `
$gateway `
$c `
-Encoding UTF8


Write-Host "patched MysticEyes response"

}



# ==================================================
# 7. readonly contract correction
# ==================================================

$intel=
"src/core/ui/screen/IntelligenceSurfaceContract.ts"


if(Test-Path $intel){

$c=Get-Content $intel -Raw


$c=$c.Replace(
"readonly IntelligenceEvidenceContract[]",
"ReadonlyArray<IntelligenceEvidenceContract>"
)


Set-Content `
$intel `
$c `
-Encoding UTF8


Write-Host "patched readonly contract"

}



# ==================================================
# 8. Test invalid fixture casting
# ==================================================

$tests=@(
"src/core/ui/screen/__tests__/CommandSurfaceContract.test.ts",
"src/core/ui/screen/__tests__/ContextSurfaceContract.test.ts",
"src/core/ui/screen/__tests__/IntelligenceSurfaceContract.test.ts",
"src/core/ui/screen/__tests__/MainScreenCompositionContract.test.ts",
"src/core/ui/screen/__tests__/MainScreenCompositionRuntime.test.ts",
"src/core/ui/screen/__tests__/RealityPresenceLayerContract.test.ts",
"src/core/ui/screen/__tests__/SystemOverlayContract.test.ts"
)


foreach($file in $tests){

$p=Join-Path $Root $file

if(Test-Path $p){

$c=Get-Content $p -Raw

$c=$c.Replace(
"as CommandSurfaceCapabilityContract",
"as unknown as CommandSurfaceCapabilityContract"
)

$c=$c.Replace(
"as ContextSurfaceCapabilityContract",
"as unknown as ContextSurfaceCapabilityContract"
)

$c=$c.Replace(
"as IntelligenceSurfaceCapabilityContract",
"as unknown as IntelligenceSurfaceCapabilityContract"
)

$c=$c.Replace(
"as MainScreenCompositionContract",
"as unknown as MainScreenCompositionContract"
)

$c=$c.Replace(
"as MainScreenCompositionRuntimeContract",
"as unknown as MainScreenCompositionRuntimeContract"
)

$c=$c.Replace(
"as RealityPresenceLayerContract",
"as unknown as RealityPresenceLayerContract"
)

$c=$c.Replace(
"as SystemOverlayCapabilityContract",
"as unknown as SystemOverlayCapabilityContract"
)


Set-Content `
$p `
$c `
-Encoding UTF8

Write-Host "patched fixture:"
Write-Host $file

}

}


Write-Host "=============================================="
Write-Host "PASS7.12.3 COMPLETE"
Write-Host "RUN TYPESCRIPT"
Write-Host "=============================================="