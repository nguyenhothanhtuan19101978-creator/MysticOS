import {
 WorkspaceCommandExecutionIntelligenceProvider
}
from "../WorkspaceCommandExecutionIntelligenceProvider";


const provider =
    new WorkspaceCommandExecutionIntelligenceProvider();


const evidence =
    provider.analyze(
        "workspace-command-intelligence-test"
    );


if (
 evidence.intelligenceState !== "active" ||
 evidence.confidence !== 0.99 ||
 evidence.evidenceCount !== 3
) {

 throw new Error(
  "WorkspaceCommandExecutionIntelligenceProviderTest FAIL"
 );

}


console.log(
 "WorkspaceCommandExecutionIntelligenceProviderTest PASS",
 evidence
);
