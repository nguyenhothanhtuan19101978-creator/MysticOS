"""
MysticOS Commander Agent

Central coordinator of all AI Agents.
"""

from ai.agents.BaseAgent import BaseAgent


class CommanderAgent(BaseAgent):

    def __init__(self):

        super().__init__("Commander")

    def execute(self, task):

        print("=" * 40)
        print("Commander Agent")
        print("=" * 40)

        print(f"Task : {task.task_id}")
        print(f"Type : {task.task_type}")
        print(f"Priority : {task.priority}")

        task.start()

        print("Commander is coordinating...")

        task.complete()

        print("Task completed.")

        return task
