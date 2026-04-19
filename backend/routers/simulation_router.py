from fastapi import APIRouter
from engine.graph_builder import build_football_graph, build_trade_graph, build_cargo_graph
from engine.simulator import simulate_remove, simulate_replace
from engine.metrics import predict_replacement_impact

router = APIRouter()

def get_graph(domain: str, team: str = "Liverpool"):
    if domain == "trade":
        G, _ = build_trade_graph()
    elif domain == "cargo":
        G, _ = build_cargo_graph()
    else:
        G, _ = build_football_graph(team)
    return G

@router.post("/simulate/remove-node")
def remove_node(domain: str = "football", node_id: str = "", team: str = "Liverpool"):
    G = get_graph(domain, team)
    return simulate_remove(G, node_id)

@router.post("/simulate/replace-node")
def replace_node(domain: str = "football", node_id: str = "", replacement: str = "", team: str = "Liverpool"):
    G = get_graph(domain, team)
    return simulate_replace(G, node_id, replacement)

@router.get("/predict")
def predict(domain: str = "football", node_id: str = "", replacement: str = "", team: str = "Liverpool"):
    G = get_graph(domain, team)
    return predict_replacement_impact(G, node_id, replacement, domain)