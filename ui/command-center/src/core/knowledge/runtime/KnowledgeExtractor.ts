import type { Episode } from "../../memory/episode/Episode";
import type { Knowledge } from "../model/Knowledge";

export class KnowledgeExtractor {

  extract(
    episode: Episode
  ): Knowledge {

    return {

      id: Date.now().toString(),

      title: episode.title,

      explanation:
        episode.summary ??
        episode.title,

      sourceEpisodeId: episode.id,

      confidence: 1,

      createdAt: Date.now(),

    };

  }

}