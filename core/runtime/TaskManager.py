from core.runtime.Task import Task


class TaskManager:

    def __init__(self):

        self.tasks = []

        self.counter = 1


    def create_task(self, name):

        task = Task(
            id=self.counter,
            name=name
        )

        self.counter += 1

        self.tasks.append(task)

        print(
            f"[TaskManager] Created: {task.name}"
        )

        return task


    def update_status(self, task_id, status):

        for task in self.tasks:

            if task.id == task_id:

                task.status = status

                return task


    def get_task(self, task_id):

        for task in self.tasks:

            if task.id == task_id:

                return task


    def all_tasks(self):

        return self.tasks