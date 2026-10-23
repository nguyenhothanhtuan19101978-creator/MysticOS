import { DefaultDecisionRuntimeConsumer } from "./runtime/DefaultDecisionRuntimeConsumer";
import type { DecisionRuntimeConsumerAdapter } from "./runtime/DecisionRuntimeConsumerAdapter";

export class DecisionEvidenceRuntimeBridgeAdapterFactory {

  static createConsumer(): DecisionRuntimeConsumerAdapter {
    return new DefaultDecisionRuntimeConsumer();
  }

}