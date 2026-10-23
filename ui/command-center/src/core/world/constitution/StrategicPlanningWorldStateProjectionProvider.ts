import {
  runtimeStrategicPlanningEngine
} from "../../runtime/RuntimeStrategicPlanningEngine";

import {
  StrategicPlanningWorldStateProjectionAdapter
} from "./StrategicPlanningWorldStateProjectionAdapter";

export const strategicPlanningWorldStateProjectionProvider =
  new StrategicPlanningWorldStateProjectionAdapter(
    runtimeStrategicPlanningEngine
  );
