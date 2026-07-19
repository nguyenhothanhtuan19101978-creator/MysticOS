from core.runtime.TaskManager import TaskManager
from core.runtime.EventBus import EventBus


def main():

    print("="*40)
    print("TaskManager & EventBus Test")
    print("="*40)


    manager = TaskManager()

    bus = EventBus()


    def completed(task):

        print(
            f"[Listener] Completed: {task.name}"
        )


    bus.subscribe(
        "TASK_COMPLETED",
        completed
    )


    task = manager.create_task(
        "Build MysticOS Dashboard"
    )


    manager.update_status(
        task.id,
        "Completed"
    )


    bus.publish(
        "TASK_COMPLETED",
        task
    )


    print()

    print(manager.all_tasks())


    print()

    print("PASS")


if __name__ == "__main__":

    main()