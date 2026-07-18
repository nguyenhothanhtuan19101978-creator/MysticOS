"""
MysticOS Knowledge Engine v1.0

Manages knowledge storage and retrieval.
"""


class KnowledgeEngine:


    def __init__(self):

        self.knowledge = {}



    def store(self, key, value):

        self.knowledge[key] = value

        print(
            f"Knowledge stored: {key}"
        )



    def retrieve(self, key):

        return self.knowledge.get(key)



    def list_knowledge(self):

        return list(
            self.knowledge.keys()
        )
