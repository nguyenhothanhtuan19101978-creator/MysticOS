import json
import os


class KnowledgeBase:

    def __init__(self):

        self.path = os.path.join(
            os.path.dirname(__file__),
            "data",
            "knowledge.json"
        )

        if not os.path.exists(self.path):

            with open(self.path, "w", encoding="utf-8") as f:
                json.dump({}, f, indent=4)

    def load(self):

        with open(self.path, "r", encoding="utf-8") as f:
            return json.load(f)

    def save(self, data):

        with open(self.path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=4, ensure_ascii=False)

    def add(self, key, value):

        data = self.load()

        data[key] = value

        self.save(data)

    def search(self, key):

        data = self.load()

        return data.get(key)

    def list_all(self):

        return self.load()
