"""
MysticOS Base Agent

Every AI Agent inherits from this class.
"""


class BaseAgent:

    def __init__(self, name: str):

        self.name = name

    def initialize(self):

        print(f"[{self.name}] initialized.")

    def execute(self, task):

        raise NotImplementedError(
            "Agent must implement execute()"
        )

    def shutdown(self):

        print(f"[{self.name}] shutdown.")
