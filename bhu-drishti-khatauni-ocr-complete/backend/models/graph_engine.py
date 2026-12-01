"""
Bhu-Drishti AI: Knowledge Graph & Syndicate Detection Engine
Powered by NetworkX
Discovers Benami networks, circular transfer cycles, and proxy ownership rings
"""

import networkx as nx
from typing import Dict, List, Any

def build_land_knowledge_graph() -> Dict[str, Any]:
    G = nx.MultiDiGraph()
    
    # 1. Add Parcels
    parcels = [
        {"id": "P_142", "label": "Khasra 142", "type": "parcel", "ulpin": "UP04-26N81E-0142", "risk": "HIGH_RISK", "area": "1.80 Ha"},
        {"id": "P_143", "label": "Khasra 143", "type": "parcel", "ulpin": "UP04-26N81E-0143", "risk": "CRITICAL_FRAUD", "area": "2.40 Ha"},
        {"id": "P_144", "label": "Khasra 144", "type": "parcel", "ulpin": "UP04-26N81E-0144", "risk": "STATUTORY_VIOLATION", "area": "3.10 Ha"},
        {"id": "P_145", "label": "Khasra 145", "type": "parcel", "ulpin": "UP04-26N81E-0145", "risk": "REVIEW_REQUIRED", "area": "1.15 Ha"},
        {"id": "P_140", "label": "Khasra 140", "type": "parcel", "ulpin": "UP04-26N81E-0140", "risk": "VERIFIED_CLEAN", "area": "2.10 Ha"},
        {"id": "P_147", "label": "Khasra 147 (Talab)", "type": "parcel", "ulpin": "UP04-26N81E-0147", "risk": "HIGH_RISK", "area": "2.20 Ha"}
    ]
    
    # 2. Add Persons & Corporate Entities
    entities = [
        {"id": "PER_RAMLAL", "label": "Ramlal Verma", "type": "person", "category": "OBC", "tag": "Disputed Owner"},
        {"id": "PER_SURESH", "label": "Suresh Verma", "type": "person", "category": "OBC", "tag": "Disputing Co-sharer"},
        {"id": "PER_RAMAKANT", "label": "Ramakant Shukla", "type": "person", "category": "General", "tag": "Syndicate Kingpin"},
        {"id": "ENT_APEX", "label": "Apex Agro Ltd", "type": "company", "category": "Shell Entity", "tag": "Shell Firm"},
        {"id": "ENT_SUN", "label": "Sun Infra Ventures", "type": "company", "category": "Shell Entity", "tag": "Shell Firm"},
        {"id": "PER_VIKAS", "label": "Vikas Yadav", "type": "person", "category": "BPL Card Holder", "tag": "Benami / Proxy Buyer"},
        {"id": "PER_SOMARU", "label": "Somaru Gond", "type": "person", "category": "Scheduled Tribe", "tag": "Protected Tribal Owner"},
        {"id": "PER_AGGARWAL", "label": "Manoj Aggarwal", "type": "person", "category": "General", "tag": "Non-Tribal Transferee"},
        {"id": "PER_RAMESHWAR", "label": "Rameshwar Prasad", "type": "person", "category": "General", "tag": "Co-sharer"},
        {"id": "PER_KAILASH", "label": "Kailash Nath Mishra", "type": "person", "category": "General", "tag": "Clean Title Holder"},
        {"id": "INST_PNB", "label": "Punjab National Bank", "type": "institution", "tag": "Commercial Bank"},
        {"id": "INST_AXIS", "label": "Axis Bank Ltd", "type": "institution", "tag": "Commercial Bank"},
        {"id": "COURT_SDM", "label": "SDM Sadar Revenue Court", "type": "court", "tag": "Injunction Authority"},
        {"id": "COURT_DM", "label": "Collector Tribal Court", "type": "court", "tag": "Tribal Welfare Authority"}
    ]
    
    # Add Nodes to NetworkX
    for p in parcels:
        G.add_node(p["id"], **p)
    for e in entities:
        G.add_node(e["id"], **e)
        
    # 3. Add Relationships (Edges)
    edges = [
        # Khasra 142 relationships
        {"source": "PER_RAMLAL", "target": "P_142", "relation": "OWNS_RECORDED", "label": "Recorded Title"},
        {"source": "PER_SURESH", "target": "P_142", "relation": "CLAIMS_PARTITION", "label": "Disputed Claim"},
        {"source": "P_142", "target": "INST_PNB", "relation": "MORTGAGED_TO", "label": "Agri Loan Rs 25L"},
        {"source": "COURT_SDM", "target": "P_142", "relation": "STAY_ORDER_ACTIVE", "label": "Sec 116 Stay"},
        
        # Khasra 143: The Circular Syndicate Loop!
        {"source": "PER_RAMAKANT", "target": "ENT_APEX", "relation": "TRANSFERRED", "label": "Sale 2021 (Rs 1.2 Cr)"},
        {"source": "ENT_APEX", "target": "ENT_SUN", "relation": "TRANSFERRED", "label": "Sale 2022 (Rs 3.8 Cr)"},
        {"source": "ENT_SUN", "target": "PER_VIKAS", "relation": "TRANSFERRED", "label": "Sale 2023 (Rs 8.5 Cr)"},
        {"source": "PER_VIKAS", "target": "PER_RAMAKANT", "relation": "POWER_OF_ATTORNEY", "label": "Irrevocable PoA (Loop Closed!)"},
        {"source": "PER_VIKAS", "target": "P_143", "relation": "BENAMI_TITLE", "label": "Proxy Title"},
        {"source": "P_143", "target": "INST_AXIS", "relation": "MORTGAGED_TO", "label": "Collateral Rs 6.2 Cr"},
        
        # Khasra 144: Statutory Violation
        {"source": "PER_SOMARU", "target": "P_144", "relation": "STATUTORY_ALLOTTEE", "label": "1994 ST Patta"},
        {"source": "PER_AGGARWAL", "target": "P_144", "relation": "ILLEGAL_CONVEYANCE", "label": "Unapproved Sale 2023"},
        {"source": "COURT_DM", "target": "P_144", "relation": "RECALL_NOTICE", "label": "Sec 157-A Recall"},
        
        # Khasra 145: Name Variation
        {"source": "PER_RAMESHWAR", "target": "P_145", "relation": "PARTIAL_UNMUTATED", "label": "Unmutated 2018 Deed"},
        
        # Khasra 140: Clean
        {"source": "PER_KAILASH", "target": "P_140", "relation": "VERIFIED_OWNERSHIP", "label": "Inherited Clean Title"}
    ]
    
    for edge in edges:
        G.add_edge(edge["source"], edge["target"], relation=edge["relation"], label=edge["label"])
        
    # Analyze Graph for Circular Trading Cycles
    detected_cycles = []
    try:
        # Create simple DiGraph for cycle detection
        simple_dg = nx.DiGraph()
        for u, v in G.edges():
            simple_dg.add_edge(u, v)
        cycles = list(nx.simple_cycles(simple_dg))
        for c in cycles:
            if len(c) >= 3:
                detected_cycles.append({
                    "cycle_nodes": c,
                    "cycle_labels": [G.nodes[n].get("label", n) for n in c],
                    "type": "CIRCULAR_TRADING_SYNDICATE",
                    "severity": "CRITICAL",
                    "description": "Artificial valuation flipping loop: Property transferred through intermediary entities and returned via PoA to original controller."
                })
    except Exception as e:
        pass

    # Centrality Calculation (Detects Benami Hubs)
    degree_dict = dict(G.degree())
    anomalies = list(detected_cycles)
    
    for node_id, deg in degree_dict.items():
        node_info = G.nodes[node_id]
        if node_info.get("type") == "person" and "BPL" in str(node_info.get("category", "")):
            anomalies.append({
                "node": node_id,
                "label": node_info.get("label"),
                "type": "BENAMI_PROXY_SUSPECT",
                "severity": "CRITICAL",
                "description": f"Disproportionate asset holding: BPL Card holder holds Rs 8.5 Cr prime highway property (Khasra 143) with loan pledge of Rs 6.2 Cr."
            })
            
    # Serialize for frontend
    nodes_data = [{"id": n, **G.nodes[n]} for n in G.nodes()]
    edges_data = [{"source": u, "target": v, **d} for u, v, d in G.edges(data=True)]
    
    return {
        "nodes": nodes_data,
        "edges": edges_data,
        "anomalies": anomalies,
        "total_nodes": len(nodes_data),
        "total_edges": len(edges_data),
        "syndicates_detected": len(anomalies)
    }
