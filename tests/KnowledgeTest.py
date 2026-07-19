from ai.agents.KnowledgeAgent import KnowledgeAgent


agent = KnowledgeAgent()

agent.learn("MysticOS", "Enterprise AI Operating System")

agent.learn("Commander", "Leader of all AI Agents")

print(agent.search("MysticOS"))

print(agent.knowledge())
