export interface RealityArchitectContract {

  id: string;

  defineSpace(
    name: string
  ): unknown;


  defineAtmosphere(
    atmosphere: unknown
  ): unknown;

}
