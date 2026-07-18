"""
MysticOS Config Manager v1.0

Manages MysticOS system configuration.
"""

import json


class ConfigManager:


    def __init__(self):

        self.config = {}


    def load(self, path):

        with open(path, "r") as file:

            self.config = json.load(file)


        print(
            "Configuration loaded"
        )


    def get(self, key):

        return self.config.get(key)


    def set(self, key, value):

        self.config[key] = value
