import pytest

from app.api import mock_routes
from app.core.swarm_manager import SwarmManager


class DummyDB:
    def __init__(self, agents):
        self._agents = agents

    def get_agents(self):
        return self._agents


@pytest.mark.asyncio
async def test_swarm_execute_uses_manager_and_returns_targeted_agents():
    pending_commands = {}
    manager = SwarmManager(
        DummyDB(
            {
                "agent_1": {"os": "Windows"},
                "agent_2": {"os": "Linux"},
            }
        ),
        pending_commands,
    )
    mock_routes.swarm_manager = manager

    response = await mock_routes.swarm_execute(
        {
            "command": {"type": "shell", "cmd": "whoami"},
            "filters": {"os": "linux"},
        }
    )

    assert response["status"] == "QUEUED"
    assert response["targeted_agents"] == 1
    assert response["job_id"].startswith("JOB_")
    assert pending_commands["agent_2"][0]["job_id"] == response["job_id"]


@pytest.mark.asyncio
async def test_swarm_stats_returns_real_counts_from_manager():
    pending_commands = {}
    manager = SwarmManager(
        DummyDB(
            {
                "agent_1": {"os": "Windows"},
                "agent_2": {"os": "Linux"},
                "agent_3": {"os": "macOS"},
            }
        ),
        pending_commands,
    )
    mock_routes.swarm_manager = manager

    response = await mock_routes.swarm_stats()

    assert response["windows"] == 1
    assert response["linux"] == 1
    assert response["macos"] == 1
    assert response["active"] == 3
