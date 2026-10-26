export class ReactDomRealityMapper {
  map(component: unknown, geometry: unknown) {
    return {
      component,
      geometry,
      linked: true
    };
  }
}
