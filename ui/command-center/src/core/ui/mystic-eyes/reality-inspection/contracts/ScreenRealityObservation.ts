export interface ScreenRealityObservation {

  target: string;

  visible: boolean;

  mounted: boolean;

  responsive: boolean;

  issues: string[];

  visibleText?: string;

  headings?: readonly string[];

  counts?: Record<string, number>;

}
