"""
MysticOS Service Registry v1.0

Manages registration and discovery of system services.
"""


class ServiceRegistry:


    def __init__(self):

        self.services = {}


    def register(self, name, service):

        self.services[name] = service

        print(
            f"Service registered: {name}"
        )


    def get(self, name):

        return self.services.get(name)


    def list_services(self):

        return list(
            self.services.keys()
        )
