export interface UIArchitectContract {

  id: string;

  defineSurface(
    name: string
  ): unknown;

  defineHierarchy(
    structure: unknown
  ): unknown;

}
