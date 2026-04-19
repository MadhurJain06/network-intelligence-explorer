import networkx as nx

PLAYER_PROFILES = {
    "Naby Keïta":               {"pass_accuracy": 0.81, "press_resistance": 0.74, "xG_contribution": 0.08},
    "James Milner":             {"pass_accuracy": 0.84, "press_resistance": 0.79, "xG_contribution": 0.05},
    "Alex Oxlade-Chamberlain":  {"pass_accuracy": 0.78, "press_resistance": 0.72, "xG_contribution": 0.11},
    "Harvey Elliott":           {"pass_accuracy": 0.80, "press_resistance": 0.70, "xG_contribution": 0.09},
    "Curtis Jones":             {"pass_accuracy": 0.79, "press_resistance": 0.71, "xG_contribution": 0.07},
    "Caoimhin Kelleher":        {"pass_accuracy": 0.85, "press_resistance": 0.80, "xG_contribution": 0.00},
    "Konstantinos Tsimikas":    {"pass_accuracy": 0.82, "press_resistance": 0.75, "xG_contribution": 0.04},
    "Ibrahima Konaté":          {"pass_accuracy": 0.83, "press_resistance": 0.85, "xG_contribution": 0.02},
    "Joe Gomez":                {"pass_accuracy": 0.84, "press_resistance": 0.83, "xG_contribution": 0.02},
    "Diogo Jota":               {"pass_accuracy": 0.77, "press_resistance": 0.76, "xG_contribution": 0.18},
    "Darwin Núñez":             {"pass_accuracy": 0.72, "press_resistance": 0.70, "xG_contribution": 0.22},
    "Luis Díaz":                {"pass_accuracy": 0.78, "press_resistance": 0.74, "xG_contribution": 0.15},
    "Takumi Minamino":          {"pass_accuracy": 0.80, "press_resistance": 0.73, "xG_contribution": 0.10},
    "Divock Origi":             {"pass_accuracy": 0.74, "press_resistance": 0.68, "xG_contribution": 0.12},
    "Georginio Wijnaldum":      {"pass_accuracy": 0.87, "press_resistance": 0.83, "xG_contribution": 0.09},
}

BASE_XG = 2.1

def compute_metrics(G: nx.Graph) -> dict:
    if len(G.nodes) == 0:
        return {}

    btw        = nx.betweenness_centrality(G, weight="weight", normalized=True)
    deg        = dict(G.degree(weight="weight"))
    clustering = nx.clustering(G.to_undirected() if G.is_directed() else G)
    density    = nx.density(G)

    try:
        UG      = G.to_undirected() if G.is_directed() else G
        largest = max(nx.connected_components(UG), key=len)
        sub     = UG.subgraph(largest)
        avg_path = nx.average_shortest_path_length(sub)
    except Exception:
        avg_path = None

    max_deg = max(deg.values()) if deg else 1

    nodes = []
    for node in G.nodes:
        node_data = dict(G.nodes[node])
        nodes.append({
            "id":           node,
            "label":        node,
            "betweenness":  round(btw.get(node, 0), 4),
            "degree":       deg.get(node, 0),
            "degree_norm":  round(deg.get(node, 0) / max_deg, 4),
            "clustering":   round(clustering.get(node, 0), 4),
            "x":            node_data.get("x", 0.5),
            "y":            node_data.get("y", 0.5),
            "position":     node_data.get("position", ""),
            "pos_short":    node_data.get("pos_short", ""),
            "passes_made":  node_data.get("passes_made", 0),
            "passes_received": node_data.get("passes_received", 0),
            "lat":      node_data.get("lat"),
            "lng":      node_data.get("lng"),
            "region":   node_data.get("region", ""),
        })

    nodes.sort(key=lambda x: x["betweenness"], reverse=True)

    edges = []
    for a, b, data in G.edges(data=True):
        edges.append({
            "source": a,
            "target": b,
            "weight": data.get("weight", 1)
        })

    flow_efficiency = round(1 / avg_path, 4) if avg_path else None

    return {
        "nodes":           nodes,
        "edges":           edges,
        "density":         round(density, 4),
        "avg_path":        round(avg_path, 4) if avg_path else None,
        "flow_efficiency": flow_efficiency,
        "node_count":      len(nodes),
        "edge_count":      len(edges),
        "top_hub":         nodes[0]["id"] if nodes else None,
    }


def predict_replacement_impact(
    G: nx.Graph,
    node_id: str,
    replacement: str,
    domain: str = "football"
) -> dict:
    """
    Predicts what metrics would look like if replacement played instead.
    For football: predicts xG impact.
    For trade/cargo: predicts transit time impact.
    """
    before = compute_metrics(G)

    btw_score    = before["nodes"]
    node_btw     = next((n["betweenness"] for n in btw_score if n["id"] == node_id), 0)
    flow_before  = before.get("flow_efficiency") or 0.5

    if domain == "football":
        profile      = PLAYER_PROFILES.get(replacement, {"pass_accuracy": 0.75, "xG_contribution": 0.08})
        flow_after   = flow_before * (1 - node_btw * (1 - profile["pass_accuracy"]))
        xg_before    = round(BASE_XG, 2)
        xg_after     = round(BASE_XG * (flow_after / flow_before) + profile["xG_contribution"], 2)
        return {
            "domain":           "football",
            "removed":          node_id,
            "replacement":      replacement,
            "xG_before":        xg_before,
            "xG_after":         xg_after,
            "xG_delta":         round(xg_after - xg_before, 2),
            "flow_before":      round(flow_before, 4),
            "flow_after":       round(flow_after, 4),
            "pass_accuracy":    profile["pass_accuracy"],
            "verdict":          _verdict_football(xg_after - xg_before),
        }

    else:
        BASE_DAYS      = 14.0
        HOP_COST_DAYS  = 2.3
        avg_path_before = before.get("avg_path") or 2.5

        G_sim           = G.copy()
        G_sim.remove_node(node_id)
        after           = compute_metrics(G_sim)
        avg_path_after  = after.get("avg_path") or (avg_path_before + node_btw * 3)

        days_before = round(BASE_DAYS + avg_path_before * HOP_COST_DAYS, 1)
        days_after  = round(BASE_DAYS + avg_path_after  * HOP_COST_DAYS, 1)

        BASE_COST      = 1800.0
        cost_before    = round(BASE_COST * avg_path_before, 0)
        cost_after     = round(BASE_COST * avg_path_after,  0)

        return {
            "domain":             domain,
            "removed":            node_id,
            "rerouted_through":   replacement,
            "transit_days_before": days_before,
            "transit_days_after":  days_after,
            "days_delta":          round(days_after - days_before, 1),
            "cost_usd_before":     cost_before,
            "cost_usd_after":      cost_after,
            "cost_delta":          round(cost_after - cost_before, 0),
            "avg_path_before":     round(avg_path_before, 2),
            "avg_path_after":      round(avg_path_after, 2),
            "verdict":             _verdict_port(days_after - days_before),
        }


def _verdict_football(xg_delta: float) -> str:
    if xg_delta >= 0.1:
        return "Upgrade — replacement improves attacking threat"
    if xg_delta >= -0.1:
        return "Neutral — minimal impact on goal expectation"
    if xg_delta >= -0.3:
        return "Moderate downgrade — noticeable drop in attacking play"
    return "Significant downgrade — team creativity severely affected"


def _verdict_port(days_delta: float) -> str:
    if days_delta <= 0:
        return "Alternative route is equally efficient or better"
    if days_delta <= 2:
        return "Minor delay — acceptable rerouting option"
    if days_delta <= 5:
        return "Moderate delay — supply chain impact expected"
    return "Severe disruption — major rerouting cost and delay"