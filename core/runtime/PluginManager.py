"""
MysticOS Plugin Manager v1.0

Manages loading and lifecycle of MysticOS plugins.
"""


class PluginManager:


    def __init__(self):

        self.plugins = {}


    def load(self, name, plugin):

        self.plugins[name] = plugin

        print(
            f"Plugin loaded: {name}"
        )


    def unload(self, name):

        if name in self.plugins:

            del self.plugins[name]

            print(
                f"Plugin unloaded: {name}"
            )


    def list_plugins(self):

        return list(
            self.plugins.keys()
        )
