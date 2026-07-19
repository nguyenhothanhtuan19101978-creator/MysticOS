"""
MysticOS Enterprise AI Operating System

BaseAgent v1.0
"""

from abc import ABC, abstractmethod


class BaseAgent(ABC):

    def __init__(self, name: str):
        self.name = name
        self.status = "Idle"

    def initialize(self):
        self.status = "Ready"
        print(f"[{self.name}] initialized.")

    def shutdown(self):
        self.status = "Offline"
        print(f"[{self.name}] shutdown.")

    @abstractmethod
    def execute(self, task):
        """Execute a task."""
        pass
