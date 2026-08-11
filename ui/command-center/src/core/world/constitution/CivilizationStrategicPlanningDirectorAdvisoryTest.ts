import {
  CivilizationStrategicPlanningDirectorAdvisoryService
} from "./CivilizationStrategicPlanningDirectorAdvisory";

const service =
  new CivilizationStrategicPlanningDirectorAdvisoryService();

const allowed =
  service.advise(
    "CIV-001",
    "OBJ-ALLOW",
    "Governed Civilization Strategy",
    "Evidence-backed strategic advisory.",
    ["EVIDENCE-126"]
  );

const review =
  service.advise(
    "CIV-001",
    "OBJ-REVIEW",
    "Unverified Civilization Strategy",
    "Strategic advisory without evidence."
  );

console.log(JSON.stringify({
  success:
    allowed.decision === "ALLOW" &&
    review.decision === "REVIEW" &&
    allowed.advisoryOnly === true &&
    review.advisoryOnly === true,
  allowedDecision:
    allowed.decision,
  reviewDecision:
    review.decision,
  advisoryOnly:
    allowed.advisoryOnly
}));
