from knowledge.KnowledgeBase import KnowledgeBase


class MemoryStore:

    def __init__(self):

        self.db = KnowledgeBase()

    def remember(self, key, value):

        self.db.add(key, value)

    def recall(self, key):

        return self.db.search(key)

    def all_memory(self):

        return self.db.list_all()
