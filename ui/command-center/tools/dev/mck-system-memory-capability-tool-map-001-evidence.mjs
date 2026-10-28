import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";


const root =
  process.cwd();


const registryPath =
  path.join(
    root,
    "src/core/memory/MysticMemoryToolRegistry.generated.ts",
  );


const catalogPath =
  path.join(
    root,
    "src/core/memory/MysticCapabilityCatalog.ts",
  );


const dashboardPath =
  path.join(
    root,
    "src/ui/command-center/memory/MemoryDashboard.tsx",
  );


const evidencePath =
  path.join(
    root,
    "tools/dev/evidence/MCK-SYSTEM-MEMORY-CAPABILITY-TOOL-MAP-001.json",
  );


function requireFile(
  filePath,
) {

  if (
    !fs.existsSync(
      filePath,
    )
  ) {

    throw new Error(
      `Required file missing: ${filePath}`,
    );

  }

}


requireFile(
  registryPath,
);

requireFile(
  catalogPath,
);

requireFile(
  dashboardPath,
);


const registry =
  fs.readFileSync(
    registryPath,
    "utf8",
  );


const catalog =
  fs.readFileSync(
    catalogPath,
    "utf8",
  );


const dashboard =
  fs.readFileSync(
    dashboardPath,
    "utf8",
  );


const toolMatches =
  registry.match(
    /^\s*id:\s*'tool-/gm,
  ) ?? [];


const categoryMatches =
  registry.match(
    /category:\s*'([^']+)'/g,
  ) ?? [];


const toolNames =
  [
    "mck-dashboard",
    "mck-memory",
    "mck-pipeline",
  ].map(
    name => ({
      name,
      discovered:
        registry.includes(
          `name: '${name}'`,
        ),
    }),
  );


const capabilityAnchors =
  [
    "bicanh-dashboard-snapshot",
    "bicanh-reality-assessment",
    "system-memory",
  ].map(
    id => ({
      id,
      registered:
        catalog.includes(
          `"${id}"`,
        ),
    }),
  );


const dashboardFeatures = {

  tools:
    dashboard.includes(
      '"TOOLS"',
    ),

  capabilities:
    dashboard.includes(
      '"CAPABILITIES"',
    ),

  functions:
    dashboard.includes(
      '"FUNCTIONS"',
    ),

  domains:
    dashboard.includes(
      '"DOMAINS"',
    ),

  search:
    dashboard.includes(
      "mysticSystemMemoryService",
    ),

};


const gitCommit =
  execFileSync(
    "git",
    [
      "rev-parse",
      "HEAD",
    ],
    {
      cwd:
        root,
      encoding:
        "utf8",
    },
  ).trim();


const status =
  execFileSync(
    "git",
    [
      "status",
      "--short",
    ],
    {
      cwd:
        root,
      encoding:
        "utf8",
    },
  ).trim();


const evidence = {

  kind:
    "MCK_SYSTEM_MEMORY_CAPABILITY_TOOL_MAP_EVIDENCE",

  checkpoint:
    "MCK-SYSTEM-MEMORY-CAPABILITY-TOOL-MAP-001",

  title:
    "Extensible System Capability & Tool Discovery",

  capturedAt:
    new Date().toISOString(),

  source:
    "MysticOS System Memory",

  projectRoot:
    root,

  gitCommit,

  discovery: {

    generatedRegistry:
      "src/core/memory/MysticMemoryToolRegistry.generated.ts",

    discoveredToolCount:
      toolMatches.length,

    categoryCount:
      new Set(
        categoryMatches.map(
          value =>
            value
              .replace(
                /^category:\s*'/,
                "",
              )
              .replace(
                /'$/,
                "",
              ),
        ),
      ).size,

    knownTools:
      toolNames,

  },

  capabilities:
    capabilityAnchors,

  dashboard:
    dashboardFeatures,

  verification: {

    generatedRegistryExists:
      fs.existsSync(
        registryPath,
      ),

    capabilityCatalogExists:
      fs.existsSync(
        catalogPath,
      ),

    dashboardExists:
      fs.existsSync(
        dashboardPath,
      ),

  },

  workingTreeAtCapture:
    status,

};


fs.mkdirSync(
  path.dirname(
    evidencePath,
  ),
  {
    recursive:
      true,
  },
);


fs.writeFileSync(
  evidencePath,
  JSON.stringify(
    evidence,
    null,
    2,
  ),
  "utf8",
);


console.log(
  "=== MCK-SYSTEM-MEMORY-CAPABILITY-TOOL-MAP-001 EVIDENCE ===",
);

console.log(
  JSON.stringify(
    evidence,
    null,
    2,
  ),
);

console.log(
  `Evidence written: ${evidencePath}`,
);