import type { VocabularyEntry } from "./Vocabulary";

class VocabularyRegistry {

    private entries =
        new Map<string, VocabularyEntry>();

    register(entry: VocabularyEntry) {

        this.entries.set(
            entry.phrase.toLowerCase(),
            entry
        );

    }

    find(text: string) {

        return this.entries.get(
            text.toLowerCase()
        );

    }

}

export const vocabularyRegistry =
    new VocabularyRegistry();