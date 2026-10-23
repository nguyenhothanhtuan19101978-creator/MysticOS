import {
  RuntimeStrategicPlanningEngine
} from "../../runtime/RuntimeStrategicPlanningEngine";

import {
  StrategicPlanningWorldStateProjectionAdapter
} from "./StrategicPlanningWorldStateProjectionAdapter";

function assert(
  condition: boolean,
  message: string
): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

export function runStrategicPlanningWorldStateProjectionIntegrationTest() {

  const engine =
    new RuntimeStrategicPlanningEngine();

  const adapter =
    new StrategicPlanningWorldStateProjectionAdapter(
      engine
    );

  const plan =
    engine.createPlan(
      "Projection Test Plan",
      "Validate strategic planning world state projection"
    );

  engine.activate(plan.id);

  const milestone =
    engine.addMilestone(
      plan.id,
      "Projection Milestone",
      "Validate milestone projection"
    );

  assert(
    milestone !== undefined,
    "milestone should be created"
  );

  if (!milestone) {
    throw new Error("Milestone creation unexpectedly returned undefined");
  }

  engine.updateMilestone(
    plan.id,
    milestone.id,
    100
  );

  const projection =
    adapter.project();

  assert(
    projection.projectionId.length > 0,
    "projectionId should exist"
  );

  assert(
    projection.timestamp > 0,
    "timestamp should exist"
  );

  assert(
    projection.totalPlans === 1,
    "totalPlans should equal 1"
  );

  assert(
    projection.activePlans === 1,
    "activePlans should equal 1"
  );

  assert(
    projection.completedPlans === 0,
    "completedPlans should equal 0"
  );

  assert(
    projection.plans.length === 1,
    "plan projection count should equal 1"
  );

  const projectedPlan =
    projection.plans[0];

  assert(
    projectedPlan !== undefined,
    "projected plan should exist"
  );

  if (!projectedPlan) {
    throw new Error("Projected plan unexpectedly missing");
  }

  assert(
    projectedPlan.planId === plan.id,
    "projected plan id should match"
  );

  assert(
    projectedPlan.title === "Projection Test Plan",
    "projected title should match"
  );

  assert(
    projectedPlan.status === "ACTIVE",
    "projected status should be ACTIVE"
  );

  assert(
    projectedPlan.progress === 100,
    "projected progress should equal 100"
  );

  assert(
    projectedPlan.milestoneCount === 1,
    "milestone count should equal 1"
  );

  assert(
    projectedPlan.completedMilestones === 1,
    "completed milestone count should equal 1"
  );

  console.log(
    "[PASS] Strategic Planning World State Projection Integration Test"
  );

  return projection;
}
