interface MysticOSSpatialMemoryAnalysis {
  influence: number;
  count: number;
}

export class MysticOSSpatialMemoryEnvironmentProjection {
  project(analysis: MysticOSSpatialMemoryAnalysis) {
    return {
      worldMemoryLevel: analysis.influence,
      adaptive: analysis.count > 0,
    };
  }
}