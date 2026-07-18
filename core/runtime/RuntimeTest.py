"""
MysticOS Runtime Integration Test v1.0
"""

from RuntimeCore import RuntimeCore
from ServiceRegistry import ServiceRegistry
from PluginManager import PluginManager


def test_runtime():

    print(
        "🜂 Starting MysticOS Runtime Test..."
    )


    runtime = RuntimeCore()


    service = ServiceRegistry()

    service.register(
        "TestService",
        "ACTIVE"
    )


    plugin = PluginManager()

    plugin.load(
        "DemoPlugin",
        "v1.0"
    )


    runtime.start()


    print(
        "Services:",
        service.list_services()
    )


    print(
        "Plugins:",
        plugin.list_plugins()
    )


    print(
        "🜂 Runtime Test Completed"
    )


if __name__ == "__main__":

    test_runtime()
