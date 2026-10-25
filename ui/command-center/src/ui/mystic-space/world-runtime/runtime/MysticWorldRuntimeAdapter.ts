export class MysticWorldRuntimeAdapter {
  connect() {
    return {
      canvas: true,

      surface: true,

      composition: true,

      runtime: true,
    };
  }
}
