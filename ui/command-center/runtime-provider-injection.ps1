$path = "src/core/runtime/RuntimeService.ts"

$content = Get-Content $path -Raw


# Add imports
$content = $content -replace `
'import \{\s*RuntimeDiagnosticsManager\s*\} from "./RuntimeDiagnosticsManager";',
'import {
    RuntimeDiagnosticsManager
} from "./RuntimeDiagnosticsManager";


import {
    DefaultKernelStatusProvider
} from "./providers/DefaultKernelStatusProvider";


import {
    DefaultMemoryStatusProvider
} from "./providers/DefaultMemoryStatusProvider";'


# Add properties
$content = $content -replace `
'private readonly diagnosticsManager:\s*RuntimeDiagnosticsManager;',
'private readonly diagnosticsManager:
        RuntimeDiagnosticsManager;


    private readonly kernelStatusProvider:
        DefaultKernelStatusProvider;


    private readonly memoryStatusProvider:
        DefaultMemoryStatusProvider;'


# Add initialization
$content = $content -replace `
'this\.healingManager\s*=\s*
\s*new RuntimeHealingManager\(
\s*this\.registry,
\s*this\.selfHealingEngine
\s*\);',
'this.healingManager =
            new RuntimeHealingManager(
                this.registry,
                this.selfHealingEngine
            );


        this.kernelStatusProvider =
            new DefaultKernelStatusProvider();


        this.memoryStatusProvider =
            new DefaultMemoryStatusProvider();'


# Update diagnostics constructor
$content = $content -replace `
'new RuntimeDiagnosticsManager\(
\s*this\.registry,
\s*this\.lifecycleManager,
\s*this\.healingManager
\s*\)',
'new RuntimeDiagnosticsManager(
                this.registry,
                this.lifecycleManager,
                this.healingManager,
                this.kernelStatusProvider,
                this.memoryStatusProvider
            )'


Set-Content `
    -Path $path `
    -Value $content `
    -Encoding utf8


Write-Host "✅ RuntimeService Provider Injection completed"
