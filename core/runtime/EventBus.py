"""
MysticOS Event Bus v1.0

Communication layer between MysticOS components.
"""


class EventBus:

    def __init__(self):

        self.listeners = {}


    def subscribe(self, event, callback):

        if event not in self.listeners:

            self.listeners[event] = []

        self.listeners[event].append(callback)


    def emit(self, event, data=None):

        print(
            f"EVENT: {event}"
        )

        for callback in self.listeners.get(
            event,
            []
        ):

            callback(data)
