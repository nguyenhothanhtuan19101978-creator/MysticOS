export interface LiveComponentCompositionContract {
  name: string;

  components: string[];

  state: "READY" | "MOUNTED";
}
