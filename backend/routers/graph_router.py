from fastapi import APIRouter
from engine.graph_builder import (
    build_football_graph, build_trade_graph,
    build_cargo_graph, get_available_teams
)
from engine.metrics import compute_metrics

router = APIRouter()

def get_graph(domain: str, team: str = "Liverpool"):
    if domain == "trade":
        G, players = build_trade_graph()
    elif domain == "cargo":
        G, players = build_cargo_graph()
    else:
        G, players = build_football_graph(team)
    return G, players

@router.get("/graph")
def get_graph_data(domain: str = "football", team: str = "Liverpool"):
    G, _ = get_graph(domain, team)
    return compute_metrics(G)

@router.get("/teams")
def get_teams():
    return {"teams": get_available_teams()}