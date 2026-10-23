interface CivilizationQueryMember {
  civilizationId: string;
}

export class RealityCivilizationQueryEngine {
  static byCivilization<T extends CivilizationQueryMember>(
    members: T[],
    civilizationId: string,
  ): T[] {
    return members.filter((member) => member.civilizationId === civilizationId);
  }
}