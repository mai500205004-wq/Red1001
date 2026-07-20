import builtins
import importlib
import json
import sys

import pytest
from app.core.red_cipher import RedCipher
from app.core.database import SovereignDB
from app.core.advisor import StrategicAdvisor

@pytest.mark.unit
def test_red_cipher_encryption_decryption():
    """Verify that RedCipher can encrypt and decrypt data correctly."""
    key = b"test_secret_key"
    cipher = RedCipher(key)
    original_text = "Highly Sensitive Intel"
    
    # Encrypt
    encrypted = cipher.encrypt(original_text)
    assert encrypted != original_text
    assert isinstance(encrypted, str)
    
    # Decrypt
    decrypted = cipher.decrypt(encrypted)
    assert decrypted == original_text

@pytest.mark.unit
def test_red_cipher_key_derivation():
    """Verify key derivation produces unique keys."""
    cipher = RedCipher(b"base_key")
    key1 = cipher.derive_key("salt1")
    key2 = cipher.derive_key("salt2")
    assert key1 != key2
    assert len(key1) == 32 # SHA-256

@pytest.mark.unit
def test_sovereign_db_json_persistence(mock_db):
    """Verify that SovereignDB saves and loads from JSON correctly."""
    agent_id = "test_agent_123"
    agent_data = {"id": agent_id, "status": "ACTIVE", "os": "Linux"}
    
    # Upsert
    mock_db.upsert_agent(agent_id, agent_data)
    
    # Check in-memory
    assert agent_id in mock_db.get_agents()
    
    # Check JSON file
    with open(mock_db.storage_path, "r") as f:
        saved_db = json.load(f)
        assert agent_id in saved_db["agents"]
        assert saved_db["agents"][agent_id]["os"] == "Linux"

@pytest.mark.unit
def test_sovereign_db_network_relations(mock_db):
    """Verify network relation tracking in SovereignDB."""
    agent_id = "agent_alpha"
    neighbors = [{"ip": "192.168.1.5", "mac": "AA:BB:CC:DD:EE:FF"}]
    
    mock_db.add_network_relation(agent_id, neighbors)
    
    graph = mock_db.get_graph()
    # Find the neighbor node
    node_ids = [n["id"] for n in graph["nodes"]]
    assert "neighbor_192.168.1.5" in node_ids
    
    # Find the link
    link_sources = [l["source"] for l in graph["links"]]
    assert f"agent_{agent_id}" in link_sources


@pytest.mark.unit
def test_llm_commander_falls_back_without_gemini_dependency(monkeypatch):
    """The commander should remain importable and degrade gracefully when Gemini is unavailable."""
    import app.core.llm_commander as llm_commander_module

    original_import = builtins.__import__

    def guarded_import(name, *args, **kwargs):
        if name == "google.generativeai":
            raise ModuleNotFoundError("No module named 'google'")
        return original_import(name, *args, **kwargs)

    monkeypatch.setattr(builtins, "__import__", guarded_import)
    sys.modules.pop("app.core.llm_commander", None)

    module = importlib.import_module("app.core.llm_commander")
    commander = module.LLMCommander()

    assert commander.model is None
    assert commander.api_key is None


@pytest.mark.unit
@pytest.mark.asyncio
async def test_strategic_advisor_uses_graph_targets(monkeypatch):
    """Verify the strategic advisor derives its priority target from the live graph."""

    class DummyDB:
        def get_graph(self):
            return {
                "nodes": [
                    {"id": "agent_1", "group": 3},
                    {"id": "neighbor_192.168.1.5", "group": 4},
                ],
                "links": [{"source": "agent_1", "target": "neighbor_192.168.1.5"}],
            }

    async def fake_analyze_command(command_type, payload):
        assert command_type == "STRATEGIC_ANALYSIS_REQUEST"
        assert payload["context"]
        return {
            "summary": "Graph-based assessment",
            "priority_node": "neighbor_192.168.1.5",
            "recommended_technique": "T1021.002",
            "rationale": "The target node is the best pivot point.",
            "risk_score": 7,
        }

    monkeypatch.setattr("app.core.advisor.hive_mind.analyze_command", fake_analyze_command)

    advisor = StrategicAdvisor(DummyDB())
    result = await advisor.analyze_battlefield()

    assert result["priority_node"] == "neighbor_192.168.1.5"
    assert result["risk_score"] == 7
    assert "Graph-based assessment" in result["summary"]
