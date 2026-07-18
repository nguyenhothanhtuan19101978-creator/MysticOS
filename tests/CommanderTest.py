from ai.agents.AgentTask import AgentTask
from ai.agents.system.CommanderAgent import CommanderAgent


task = AgentTask(
    "TASK-001",
    "Research",
    "Build MysticOS",
    "High",
)

commander = CommanderAgent()

commander.initialize()

commander.execute(task)

commander.shutdown()
