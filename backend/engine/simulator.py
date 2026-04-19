import networkx as nx
from engine.metrics import compute_metrics

def simulate_remove(G: nx.Graph, node_id: str) -> dict:
    if node_id not in G.nodes:
        return {"error": f"Node '{node_id}' not found"}

    before = compute_metrics(G)

    G_sim = G.copy()
    G_sim.remove_node(node_id)
    after = compute_metrics(G_sim)

    delta = {}
    for key in ["density", "avg_path"]:
        b = before.get(key)
        a = after.get(key)
        if b is not None and a is not None:
            delta[key] = round(a - b, 4)

    return {
        "removed_node": node_id,
        "before":       before,
        "after":        after,
        "delta":        delta,
    }


def simulate_replace(G: nx.Graph, node_id: str, replacement: str) -> dict:
    removal = simulate_remove(G, node_id)
    
    quality_map = {
        "density":  0.80,
        "avg_path": 0.75,
    }

    recovery = {}
    for key, q in quality_map.items():
        d = removal["delta"].get(key, 0)
        recovery[key] = round(d * q, 4)

    return {
        "removed_node":  node_id,
        "replacement":   replacement,
        "before":        removal["before"],
        "after_removal": removal["after"],
        "delta":         removal["delta"],
        "recovery":      recovery,
    }