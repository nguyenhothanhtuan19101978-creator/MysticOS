interface VisualRealitySnapshot {
  visible: boolean;
}

export class VisualRealityValidator {
  validate(snapshot: VisualRealitySnapshot) {
    const issues: string[] = [];

    if (!snapshot.visible) {
      issues.push("Screen not visible");
    }

    return {
      snapshot,
      issues,
      status: issues.length === 0 ? "PASS" : "WARNING",
    };
  }
}