export const NeuralEventType = {

  EpisodeCreated: "episode.created",

  KnowledgeCreated: "knowledge.created",

  ExplanationCreated: "explanation.created",

} as const;

export type NeuralEventType =
  typeof NeuralEventType[keyof typeof NeuralEventType];