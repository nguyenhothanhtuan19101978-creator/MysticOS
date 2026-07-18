"""
MysticOS Agent Task

Represents a task assigned to an AI Agent.
"""


class AgentTask:

    def __init__(
        self,
        task_id: str,
        task_type: str,
        description: str,
        priority: str = "Normal",
    ):

        self.task_id = task_id

        self.task_type = task_type

        self.description = description

        self.priority = priority

        self.status = "Pending"

    def start(self):

        self.status = "Running"

    def complete(self):

        self.status = "Completed"

    def fail(self):

        self.status = "Failed"

    def __str__(self):

        return (
            f"[{self.task_id}] "
            f"{self.task_type} "
            f"({self.status})"
        )
