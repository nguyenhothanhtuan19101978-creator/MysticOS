from knowledge.MemoryStore import MemoryStore


class KnowledgeAgent:

    def __init__(self):

        self.memory = MemoryStore()

        print("[KnowledgeAgent] initialized.")

    def learn(self, key, value):

        self.memory.remember(key, value)

    def search(self, key):

        return self.memory.recall(key)

    def knowledge(self):

        return self.memory.all_memory()
