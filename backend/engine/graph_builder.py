import json
import os
import networkx as nx

DATA_PATH = os.path.join(os.path.dirname(__file__), "../data/football/events.json")

POSITION_COORDS = {
    "Goalkeeper":                {"x": 0.50, "y": 0.92},
    "Right Back":                {"x": 0.82, "y": 0.74},
    "Right Center Back":         {"x": 0.63, "y": 0.78},
    "Center Back":               {"x": 0.50, "y": 0.80},
    "Left Center Back":          {"x": 0.37, "y": 0.78},
    "Left Back":                 {"x": 0.18, "y": 0.74},
    "Right Wing Back":           {"x": 0.88, "y": 0.62},
    "Left Wing Back":            {"x": 0.12, "y": 0.62},
    "Right Defensive Midfield":  {"x": 0.68, "y": 0.60},
    "Center Defensive Midfield": {"x": 0.50, "y": 0.58},
    "Left Defensive Midfield":   {"x": 0.32, "y": 0.60},
    "Right Center Midfield":     {"x": 0.70, "y": 0.46},
    "Center Midfield":           {"x": 0.50, "y": 0.46},
    "Left Center Midfield":      {"x": 0.30, "y": 0.46},
    "Right Midfield":            {"x": 0.85, "y": 0.46},
    "Left Midfield":             {"x": 0.15, "y": 0.46},
    "Right Attacking Midfield":  {"x": 0.72, "y": 0.32},
    "Center Attacking Midfield": {"x": 0.50, "y": 0.30},
    "Left Attacking Midfield":   {"x": 0.28, "y": 0.32},
    "Right Wing":                {"x": 0.88, "y": 0.24},
    "Left Wing":                 {"x": 0.12, "y": 0.24},
    "Right Center Forward":      {"x": 0.65, "y": 0.18},
    "Center Forward":            {"x": 0.50, "y": 0.16},
    "Left Center Forward":       {"x": 0.35, "y": 0.18},
    "Secondary Striker":         {"x": 0.50, "y": 0.22},
}

def extract_lineups(events: list, team_name: str) -> dict:
    """
    Extract player name → position + coords from Starting XI event.
    Returns { player_name: { position, pos_short, x, y } }
    """
    players = {}
    for event in events:
        if event.get("type", {}).get("name") != "Starting XI":
            continue
        if event.get("team", {}).get("name") != team_name:
            continue
        lineup = event.get("tactics", {}).get("lineup", [])
        for entry in lineup:
            name     = entry["player"]["name"]
            pos_full = entry["position"]["name"]
            coords   = POSITION_COORDS.get(pos_full, {"x": 0.5, "y": 0.5})
            players[name] = {
                "position":  pos_full,
                "pos_short": _short_pos(pos_full),
                "x":         coords["x"],
                "y":         coords["y"],
            }
    return players


def _short_pos(pos_full: str) -> str:
    mapping = {
        "Goalkeeper": "GK",
        "Right Back": "RB", "Left Back": "LB",
        "Right Center Back": "RCB", "Left Center Back": "LCB", "Center Back": "CB",
        "Right Wing Back": "RWB", "Left Wing Back": "LWB",
        "Right Defensive Midfield": "RDM", "Center Defensive Midfield": "CDM",
        "Left Defensive Midfield": "LDM",
        "Right Center Midfield": "RCM", "Center Midfield": "CM",
        "Left Center Midfield": "LCM",
        "Right Midfield": "RM", "Left Midfield": "LM",
        "Right Attacking Midfield": "RAM", "Center Attacking Midfield": "CAM",
        "Left Attacking Midfield": "LAM",
        "Right Wing": "RW", "Left Wing": "LW",
        "Center Forward": "ST", "Right Center Forward": "RST",
        "Left Center Forward": "LST", "Secondary Striker": "SS",
    }
    return mapping.get(pos_full, pos_full[:3].upper())


def build_football_graph(team_name: str = "Liverpool"):
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        events = json.load(f)

    players = extract_lineups(events, team_name)
    G = nx.DiGraph()

    for name, info in players.items():
        G.add_node(name, **info)

    pass_counts = {}
    player_stats = {name: {"passes_made": 0, "passes_received": 0} for name in players}

    for event in events:
        if event.get("type", {}).get("name") != "Pass":
            continue
        if event.get("team", {}).get("name") != team_name:
            continue

        player    = event.get("player", {}).get("name")
        recipient = event.get("pass", {}).get("recipient", {}).get("name")
        outcome   = event.get("pass", {}).get("outcome")

        if not player or not recipient:
            continue
        if player not in players or recipient not in players:
            continue
        # only completed passes (no outcome = success in StatsBomb)
        if outcome is not None:
            continue

        key = (player, recipient)
        pass_counts[key] = pass_counts.get(key, 0) + 1
        player_stats[player]["passes_made"] += 1
        player_stats[recipient]["passes_received"] += 1

    for (a, b), count in pass_counts.items():
        G.add_edge(a, b, weight=count)

    # attach pass stats to nodes
    for name in players:
        if name in G.nodes:
            G.nodes[name]["passes_made"]     = player_stats[name]["passes_made"]
            G.nodes[name]["passes_received"] = player_stats[name]["passes_received"]

    return G, players


def get_available_teams() -> list:
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        events = json.load(f)
    teams = set()
    for event in events:
        if event.get("type", {}).get("name") == "Starting XI":
            teams.add(event["team"]["name"])
    return list(teams)

def build_trade_graph():
    G = nx.Graph()

    ports = {
        "Rotterdam":                    {"lat": 51.95, "lng": 4.14,    "region": "NW Europe"},
        "Hamburg":                      {"lat": 53.54, "lng": 9.99,    "region": "N Europe"},
        "Antwerp":                      {"lat": 51.23, "lng": 4.42,    "region": "W Europe"},
        "Felixstowe":                   {"lat": 51.96, "lng": 1.35,    "region": "UK"},
        "New York":                     {"lat": 40.66, "lng": -74.04,  "region": "N America East"},
        "Los Angeles":                  {"lat": 33.74, "lng": -118.27, "region": "N America West"},
        "Vancouver":                    {"lat": 49.28, "lng": -123.12, "region": "N America NW"},
        "Santos":                       {"lat": -23.95,"lng": -46.33,  "region": "S America"},
        "Dubai (Jebel Ali)":            {"lat": 24.98, "lng": 55.06,   "region": "Middle East"},
        "Deendayal Port (Kandla)":      {"lat": 22.98, "lng": 70.22,   "region": "India — Gujarat"},
        "Mumbai (JNPT)":                {"lat": 18.93, "lng": 72.84,   "region": "India — Maharashtra"},
        "Cochin Port":                  {"lat": 9.96,  "lng": 76.27,   "region": "India — Kerala"},
        "Visakhapatnam Port":           {"lat": 17.69, "lng": 83.29,   "region": "India — Andhra Pradesh"},
        "Syama Prasad Mookerjee Port":  {"lat": 22.56, "lng": 88.31,   "region": "India — West Bengal"},
        "Colombo":                      {"lat": 6.94,  "lng": 79.85,   "region": "Sri Lanka"},
        "Singapore":                    {"lat": 1.26,  "lng": 103.82,  "region": "SE Asia"},
        "Shanghai":                     {"lat": 31.23, "lng": 121.47,  "region": "E Asia"},
        "Tokyo":                        {"lat": 35.45, "lng": 139.65,  "region": "NE Asia"},
        "Sydney":                       {"lat": -33.86,"lng": 151.21,  "region": "Oceania"},
        "Port of Djibouti":             {"lat": 11.60, "lng": 43.15,   "region": "East Africa"},
        "Port of Durban":               {"lat": -29.87,"lng": 31.03,   "region": "S Africa"},
        "Port of Lagos":                {"lat": 6.45,  "lng": 3.41,    "region": "W Africa"},
    }

    for name, meta in ports.items():
        G.add_node(name, **meta)

    routes = [
        # Europe internal
        ("Rotterdam",                   "Hamburg",                  850),
        ("Rotterdam",                   "Antwerp",                  620),
        ("Rotterdam",                   "Felixstowe",               540),
        ("Hamburg",                     "Antwerp",                  480),

        # Trans-Atlantic
        ("Rotterdam",                   "New York",                 920),
        ("Antwerp",                     "New York",                 880),
        ("New York",                    "Santos",                   760),
        ("New York",                    "Los Angeles",              540),
        ("Los Angeles",                 "Vancouver",                380),

        # Europe — Middle East / Africa
        ("Rotterdam",                   "Dubai (Jebel Ali)",        780),
        ("Felixstowe",                  "Port of Lagos",            620),
        ("Rotterdam",                   "Port of Durban",           690),
        ("Port of Lagos",               "Port of Durban",           580),
        ("Port of Djibouti",            "Dubai (Jebel Ali)",        420),
        ("Port of Djibouti",            "Port of Durban",           540),
        ("Port of Djibouti",            "Cochin Port",              380),

        # India cluster
        ("Dubai (Jebel Ali)",           "Deendayal Port (Kandla)",  460),
        ("Dubai (Jebel Ali)",           "Mumbai (JNPT)",            520),
        ("Deendayal Port (Kandla)",     "Mumbai (JNPT)",            280),
        ("Mumbai (JNPT)",               "Cochin Port",              320),
        ("Cochin Port",                 "Colombo",                  240),
        ("Cochin Port",                 "Visakhapatnam Port",       360),
        ("Mumbai (JNPT)",               "Visakhapatnam Port",       420),
        ("Visakhapatnam Port",          "Syama Prasad Mookerjee Port", 380),
        ("Syama Prasad Mookerjee Port", "Colombo",                  580),

        # India — SE Asia
        ("Colombo",                     "Singapore",                480),
        ("Syama Prasad Mookerjee Port", "Singapore",                620),

        # SE Asia — East Asia
        ("Singapore",                   "Shanghai",                 720),
        ("Singapore",                   "Sydney",                   860),
        ("Shanghai",                    "Tokyo",                    480),

        # Trans-Pacific
        ("Tokyo",                       "Los Angeles",              780),
        ("Shanghai",                    "Los Angeles",              820),
        ("Vancouver",                   "Tokyo",                    740),

        # S America — Africa
        ("Santos",                      "Port of Durban",           640),
        ("Santos",                      "Port of Lagos",            580),
    ]

    for a, b, w in routes:
        G.add_edge(a, b, weight=w)

    return G, {}


def build_cargo_graph():
    G = nx.Graph()

    ports = {
        "Port of Singapore":            {"lat": 1.26,  "lng": 103.82, "region": "SE Asia"},
        "Hong Kong":                    {"lat": 22.28, "lng": 114.17, "region": "S China"},
        "Shanghai":                     {"lat": 31.23, "lng": 121.47, "region": "E China"},
        "Ningbo":                       {"lat": 29.87, "lng": 121.55, "region": "E China"},
        "Shenzhen (Yantian)":           {"lat": 22.56, "lng": 114.26, "region": "S China"},
        "Busan":                        {"lat": 35.10, "lng": 129.04, "region": "NE Asia"},
        "Port Klang":                   {"lat": 2.99,  "lng": 101.39, "region": "Malaysia"},
        "Tanjung Pelepas":              {"lat": 1.36,  "lng": 103.55, "region": "Malaysia"},
        "Laem Chabang":                 {"lat": 13.08, "lng": 100.88, "region": "Thailand"},
        "Tanjung Priok (Jakarta)":      {"lat": -6.10, "lng": 106.88, "region": "Indonesia"},
        "Colombo":                      {"lat": 6.94,  "lng": 79.85,  "region": "Sri Lanka"},
        "Deendayal Port (Kandla)":      {"lat": 22.98, "lng": 70.22,  "region": "India — Gujarat"},
        "Cochin Port":                  {"lat": 9.96,  "lng": 76.27,  "region": "India — Kerala"},
        "Visakhapatnam Port":           {"lat": 17.69, "lng": 83.29,  "region": "India — AP"},
        "Syama Prasad Mookerjee Port":  {"lat": 22.56, "lng": 88.31,  "region": "India — W Bengal"},
        "Jebel Ali":                    {"lat": 24.98, "lng": 55.06,  "region": "UAE"},
        "Khalifa Port (Abu Dhabi)":     {"lat": 24.80, "lng": 54.64,  "region": "UAE"},
        "Port of Djibouti":             {"lat": 11.60, "lng": 43.15,  "region": "East Africa"},
        "Port of Durban":               {"lat": -29.87,"lng": 31.03,  "region": "S Africa"},
        "Rotterdam":                    {"lat": 51.95, "lng": 4.14,   "region": "NW Europe"},
        "Hamburg":                      {"lat": 53.54, "lng": 9.99,   "region": "N Europe"},
    }

    for name, meta in ports.items():
        G.add_node(name, **meta)

    lanes = [
        # China cluster
        ("Shanghai",                    "Ningbo",                   95),
        ("Shanghai",                    "Hong Kong",                320),
        ("Shanghai",                    "Busan",                    420),
        ("Ningbo",                      "Hong Kong",                280),
        ("Hong Kong",                   "Shenzhen (Yantian)",       60),
        ("Hong Kong",                   "Busan",                    320),
        ("Busan",                       "Ningbo",                   380),

        # SE Asia cluster
        ("Port of Singapore",           "Port Klang",               95),
        ("Port of Singapore",           "Tanjung Pelepas",          55),
        ("Port of Singapore",           "Laem Chabang",             380),
        ("Port of Singapore",           "Tanjung Priok (Jakarta)",  420),
        ("Port of Singapore",           "Hong Kong",                620),
        ("Port of Singapore",           "Colombo",                  480),
        ("Port Klang",                  "Tanjung Pelepas",          45),
        ("Port Klang",                  "Laem Chabang",             360),
        ("Tanjung Priok (Jakarta)",     "Port Klang",               380),

        # India cluster
        ("Colombo",                     "Cochin Port",              240),
        ("Colombo",                     "Deendayal Port (Kandla)",  520),
        ("Cochin Port",                 "Deendayal Port (Kandla)",  480),
        ("Cochin Port",                 "Visakhapatnam Port",       360),
        ("Deendayal Port (Kandla)",     "Jebel Ali",                460),
        ("Visakhapatnam Port",          "Syama Prasad Mookerjee Port", 380),
        ("Syama Prasad Mookerjee Port", "Port of Singapore",        620),

        # Middle East
        ("Jebel Ali",                   "Khalifa Port (Abu Dhabi)", 55),
        ("Jebel Ali",                   "Colombo",                  480),
        ("Jebel Ali",                   "Port of Djibouti",         420),
        ("Khalifa Port (Abu Dhabi)",    "Port of Djibouti",         440),

        # Africa
        ("Port of Djibouti",            "Cochin Port",              380),
        ("Port of Djibouti",            "Port of Durban",           540),
        ("Port of Durban",              "Rotterdam",                820),

        # Europe
        ("Rotterdam",                   "Hamburg",                  120),

        # Long haul — Asia to Europe
        ("Port of Singapore",           "Rotterdam",                950),
        ("Port of Singapore",           "Jebel Ali",                620),
        ("Hong Kong",                   "Rotterdam",                880),
        ("Busan",                       "Rotterdam",                860),
    ]

    for a, b, w in lanes:
        G.add_edge(a, b, weight=w)

    return G, {}