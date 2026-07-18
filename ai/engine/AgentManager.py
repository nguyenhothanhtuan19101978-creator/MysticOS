"""
MysticOS Agent Manager v1.0

Manages AI Agents inside MysticOS.
"""


class AgentManager:


    def __init__(self):

        self.agents = {}



    def register(self, name, agent):

        self.agents[name] = agent

        print(
            f"Agent registered: {name}"
        )



    def get(self, name):

        return self.agents.get(name)



    def list_agents(self):

        return list(
            self.agents.keys()
        )



    def start_all(self):

        for name in self.agents:

            print(
                f"Starting Agent: {name}"
            )
