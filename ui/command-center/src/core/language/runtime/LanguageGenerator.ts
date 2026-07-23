import type { Episode } from "../../memory/episode/Episode";
import type { Explanation } from "../model/Explanation";

export class LanguageGenerator {

  generate(
    episode: Episode
  ): Explanation {

    return {

      id: Date.now().toString(),

      episodeId: episode.id,

      text:
        episode.summary ??
        episode.title,

      confidence: 1,

      generatedAt: Date.now(),

    };

  }

}