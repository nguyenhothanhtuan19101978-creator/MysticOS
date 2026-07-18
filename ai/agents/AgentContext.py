"""
MysticOS Agent Context

Shared runtime context for all AI agents.
"""


class AgentContext:

    def __init__(self):

        self.memory = {}

        self.current_task = None

        self.shared_data = {}

    def set_task(self, task):

        self.current_task = task

    def get_task(self):

        return self.current_task

    def remember(self, key, value):

        self.memory[key] = value

    def recall(self, key):

        return self.memory.get(key)

    def share(self, key, value):

        self.shared_data[key] = value

    def receive(self, key):

        return self.shared_data.get(key)
