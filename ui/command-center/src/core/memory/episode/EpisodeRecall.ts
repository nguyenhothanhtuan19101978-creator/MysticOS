import { EpisodeStore } from "./EpisodeStore";
import type { Episode } from "./Episode";

export class EpisodeRecall {
  private store: EpisodeStore;

  constructor(store: EpisodeStore) {
    this.store = store;
  }

  latest(): Episode | undefined {
    const episodes = this.store.all();
    return episodes.at(-1);
  }

  byId(id: string): Episode | undefined {
    return this.store.load(id);
  }

  byTitle(title: string): Episode[] {
    return this.store.find(e => e.title.includes(title));
  }
}