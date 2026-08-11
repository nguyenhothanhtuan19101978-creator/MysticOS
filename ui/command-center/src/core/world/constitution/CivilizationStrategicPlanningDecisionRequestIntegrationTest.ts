import {
  CivilizationStrategicPlanningDecisionRequestAdapter
} from "./CivilizationStrategicPlanningDecisionRequestAdapter";

const adapter =
  new CivilizationStrategicPlanningDecisionRequestAdapter();

const plan = {
  planId: "CSP-126",
  context: {
    civilizationId: "CIV-001",
    knowledgeContextIds: [],
    memoryContextIds: [],
    createdAt: Date.now()
  },
  objective: {
    objectiveId: "OBJ-126",
    title: "Civilization Strategic Coordination",
    description: "Coordinate governed strategic development.",
    priority: "HIGH" as const
  },
  status: "PROPOSED" as const,
  rationale: "Evidence-backed strategic planning.",
  evidenceIds: ["EVIDENCE-126"],
  createdAt: Date.now(),
  updatedAt: Date.now()
};

const request =
  adapter.toDecisionRequest(plan);

console.log(JSON.stringify({
  success:
    request.decisionId === "DEC-CSP-126" &&
    request.contextId === "CIV-001" &&
    request.priority === "HIGH",
  decisionId:
    request.decisionId,
  priority:
    request.priority
}));
