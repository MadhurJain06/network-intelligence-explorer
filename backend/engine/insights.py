def generate_insights(metrics: dict, domain: str = "football") -> list:
    insights = []
    nodes = metrics.get("nodes", [])
    density = metrics.get("density", 0)
    avg_path = metrics.get("avg_path")
    top_hub = metrics.get("top_hub")

    entity = "player" if domain == "football" else "port"
    flow = "passing flow" if domain == "football" else "cargo throughput"

    for node in nodes[:3]:
        btw = node["betweenness"]
        name = node["id"]
        if btw >= 0.35:
            insights.append(f"{name} is a critical bottleneck — {round(btw*100)}% of all {flow} routes pass through them.")
        elif btw >= 0.20:
            insights.append(f"{name} has high centrality and plays a key connector role in the network.")
        elif btw >= 0.10:
            insights.append(f"{name} is an important local hub within their cluster.")

    if density >= 0.6:
        insights.append("Network is highly connected — resilient to single node failures.")
    elif density >= 0.35:
        insights.append("Network has moderate connectivity — some vulnerability to key node removal.")
    else:
        insights.append("Network is sparse — highly dependent on a few critical nodes.")

    if avg_path and avg_path > 3.0:
        insights.append(f"Average path length is {avg_path} hops — consider adding direct connections to reduce latency.")
    elif avg_path and avg_path <= 2.0:
        insights.append(f"Average path length is just {avg_path} hops — excellent network efficiency.")

    return insights