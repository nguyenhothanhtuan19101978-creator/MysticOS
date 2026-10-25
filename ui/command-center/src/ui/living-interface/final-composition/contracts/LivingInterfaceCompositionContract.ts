export interface LivingInterfaceCompositionContract {
  name: string;

  layers: string[];

  state: "BUILDING" | "ACTIVE";

  responsive: boolean;
}
