import json
from .llm_commander import hive_mind


class StrategicAdvisor:
    def __init__(self, db):
        self.db = db

    async def analyze_battlefield(self) -> dict:
        """
        Analyzes the current graph to provide tactical recommendations.
        """
        graph = self.db.get_graph()
        nodes = graph.get("nodes", [])
        links = graph.get("links", [])

        active_agents = [n for n in nodes if n.get("group") == 3]
        discovered_targets = [n for n in nodes if n.get("group") == 4]
        priority_node = discovered_targets[0]["id"] if discovered_targets else None

        battlefield_context = {
            "node_count": len(nodes),
            "edge_count": len(links),
            "active_agents": [n.get("id") for n in active_agents],
            "discovered_targets": [n.get("id") for n in discovered_targets],
            "priority_node": priority_node,
        }

        prompt = f"""
        [SYSTEM: RED KING STRATEGIC ADVISOR]
        Analyze the following battlefield graph state:
        {json.dumps(battlefield_context, indent=2)}

        Provide a strategic assessment in the following JSON format:
        {{
            "summary": "High level overview",
            "priority_node": "ID of node with highest value",
            "recommended_technique": "MITRE Technique Name (ID)",
            "rationale": "Why this path?",
            "risk_score": 1-10
        }}
        """

        try:
            response = await hive_mind.analyze_command(
                "STRATEGIC_ANALYSIS_REQUEST", {"context": prompt}
            )
            if isinstance(response, dict):
                return response
            if isinstance(response, str):
                return {
                    "summary": response,
                    "priority_node": priority_node or "UNKNOWN",
                    "recommended_technique": "T1021.002",
                    "rationale": "Fallback response generated from graph context.",
                    "risk_score": 5,
                }

            return {
                "summary": "AI is analyzing nodes for potential pivoting...",
                "priority_node": priority_node or "UNKNOWN",
                "recommended_technique": "T1021.002",
                "rationale": "The discovered target is the most relevant pathway in the current graph.",
                "risk_score": 4,
            }
        except Exception as e:
            print(f"[!] Strategic Analysis Error: {e}")
            return {
                "summary": "Intelligence stream offline; using graph heuristics.",
                "priority_node": priority_node or "UNKNOWN",
                "recommended_technique": "T1021.002",
                "rationale": "Fallback assessment based on current graph structure.",
                "risk_score": 4,
            }

    def get_predicted_paths(self):
        """
        Calculates potential lateral movement paths for UI visualization.
        """
        nodes = self.db.get_graph()["nodes"]
        links = []

        # Simple heuristic: Link every active agent to 1 target they haven't scanned yet
        agents = [n for n in nodes if n["id"].startswith("agent_")]
        targets = [n for n in nodes if n["id"].startswith("neighbor_")]

        for agent in agents:
            if targets:
                # Predict a link to the first target as a "potential" path
                links.append(
                    {
                        "source": agent["id"],
                        "target": targets[0]["id"],
                        "type": "PREDICTION",
                    }
                )

        return links


# Singleton instance will be initialized in main.py
