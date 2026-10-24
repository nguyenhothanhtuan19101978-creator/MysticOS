from ai.agents.AgentTask import AgentTask
from ai.agents.system.CommanderAgent import CommanderAgent
from core.runtime.EventBus import EventBus
from core.runtime.RuntimeCore import RuntimeCore
from core.runtime.TaskManager import TaskManager


def test_task_manager_creates_and_updates_tasks():
    manager = TaskManager()

    task = manager.create_task("Test task")

    assert task.id == 1
    assert task.name == "Test task"
    assert task.status == "Pending"
    assert manager.update_status(task.id, "Completed").status == "Completed"
    assert manager.get_task(task.id) is task
    assert manager.all_tasks() == [task]


def test_event_bus_delivers_event_payload():
    bus = EventBus()
    received = []
    bus.subscribe("TASK_COMPLETED", received.append)

    bus.publish("TASK_COMPLETED", {"id": 7})

    assert received == [{"id": 7}]


def test_runtime_core_lifecycle():
    runtime = RuntimeCore()

    assert runtime.status == "INITIALIZED"
    runtime.start()
    assert runtime.status == "ACTIVE"
    runtime.stop()
    assert runtime.status == "STOPPED"


def test_commander_completes_agent_task():
    commander = CommanderAgent()
    task = AgentTask("TEST-001", "Test", "Validate CI", "High")

    result = commander.execute(task)

    assert result is task
    assert task.status == "Completed"
