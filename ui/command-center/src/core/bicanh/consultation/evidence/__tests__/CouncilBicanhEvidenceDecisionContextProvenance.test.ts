import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
import {
  describe,
  expect,
  it,
} from "vitest";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";


import {
  queryBus,
} from "../../../../communication";


import {
  CouncilBicanhEvidenceDecisionContextProvenanceInvocation,
} from "../CouncilBicanhEvidenceDecisionContextProvenanceInvocation";
import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

describe(
  "MCK-BI-CANH-CONSULTATION-014.4 â€” Council Evidence Decision Context Provenance",
  () => {

    it(
      "traces Council Decision Context back to live BÃ­ Cáº£nh evidence capabilities",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const invocation =
          new CouncilBicanhEvidenceDecisionContextProvenanceInvocation();


                const provenance =
          await invocation.invoke({
            requester:
              "COUNCIL",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-014.4",

            question:
              "Dashboard hiá»‡n táº¡i cÃ³ tráº¡ng thÃ¡i gÃ¬?",
            
  resource:
  "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
            securityContext:
              createTestSecurityContext(),
          });

        expect(
          provenance,
        )
          .toBeDefined();


        expect(
          provenance.kind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT_PROVENANCE",
          );


        expect(
  provenance.checkpoint,
)
  .toBe(
    "MCK-BI-CANH-CONSULTATION-014.4",
  );
expect(
  provenance.resource,
)
  .toBe(
     "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
  );

        expect(
          provenance.contextKind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",
          );


        expect(
          provenance.assessment,
        )
          .toBeDefined();


        expect(
          provenance.severity,
        )
          .toBeDefined();


        expect(
          provenance.decisionReady,
        )
          .toBe(
            provenance.assessment === "OBSERVED",
          );


        expect(
          provenance.evidence.content,
        )
          .toBe(true);


        expect(
          provenance.evidence.runtime,
        )
          .toBe(true);


        expect(
          provenance.evidence.manifest,
        )
          .toBe(true);


        expect(
          provenance.evidence.file,
        )
          .toBe(true);


        expect(
          provenance.evidence.dashboard,
        )
          .toBe(true);


        expect(
          provenance.sources,
        )
          .toContain(
            "GET_BICANH_EVIDENCE_DECISION_CONTEXT",
          );


        expect(
          provenance.sources,
        )
          .toContain(
            "GET_EVIDENCE_BUNDLE",
          );


        expect(
          provenance.sources,
        )
          .toContain(
            "GET_BICANH_REALITY_ASSESSMENT",
          );


        expect(
          provenance.sources,
        )
          .toContain(
            "GET_EVIDENCE_MANIFEST",
          );


        expect(
          provenance.sources,
        )
          .toContain(
            "GET_CONTENT",
          );


        expect(
          provenance.sources,
        )
          .toContain(
            "GET_RUNTIME",
          );


        expect(
          provenance.sources,
        )
          .toContain(
            "GET_FILE_EVIDENCE",
          );


        expect(
          provenance.sources,
        )
          .toContain(
            "GET_DASHBOARD_SNAPSHOT",
          );


        expect(
          queryBus.listQueries(),
        )
          .toContain(
            "GET_BICANH_EVIDENCE_DECISION_CONTEXT_PROVENANCE",
          );


        console.log(
          "=== COUNCIL EVIDENCE DECISION CONTEXT PROVENANCE ===",
        );


        console.log(
          JSON.stringify(
            provenance,
            null,
            2,
          ),
        );

      },
    );

  },
);

