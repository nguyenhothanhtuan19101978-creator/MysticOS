import type { Episode } from "./Episode";

export class EpisodeStore {
  private episodes: Episode[] = [];

  save(episode: Episode): void {
    this.episodes.push(episode);
  }

  load(id: string): Episode | undefined {
    return this.episodes.find(e => e.id === id);
  }

  find(predicate: (episode: Episode) => boolean): Episode[] {
    return this.episodes.filter(predicate);
  }

  all(): Episode[] {
    return [...this.episodes];
  }
}