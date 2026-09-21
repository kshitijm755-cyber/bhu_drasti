"""
Bhu-Drishti AI: Knowledge Graph & Syndicate Detection Engine
Powered by NetworkX

Discovers:
- Benami networks
- Circular transfer cycles
- Proxy ownership rings
- Suspicious ownership relationships
- Financial and legal relationships
"""

import networkx as nx
from typing import Dict, List, Any


def build_land_knowledge_graph() -> Dict[str, Any]:
    """
    Build the Bhu-Drishti land knowledge graph.

    Returns:
        Dictionary containing:
        - nodes
        - edges
        - anomalies
        - total_nodes
        - total_edges
        - syndicates_detected
    """

    G = nx.MultiDiGraph()

    # ============================================================
    # Parcel Nodes
    # ============================================================

    parcels = [
        {
            "id": "P_142",
            "label": "Khasra 142",
            "type": "parcel",
            "ulpin": "UP04-26N81E-0142",
            "risk": "HIGH_RISK",
            "area": "1.80 Ha"
        },
        {
            "id": "P_143",
            "label": "Khasra 143",
            "type": "parcel",
            "ulpin": "UP04-26N81E-0143",
            "risk": "CRITICAL_FRAUD",
            "area": "2.40 Ha"
        },
        {
            "id": "P_144",
            "label": "Khasra 144",
            "type": "parcel",
            "ulpin": "UP04-26N81E-0144",
            "risk": "STATUTORY_VIOLATION",
            "area": "3.10 Ha"
        },
        {
            "id": "P_145",
            "label": "Khasra 145",
            "type": "parcel",
            "ulpin": "UP04-26N81E-0145",
            "risk": "REVIEW_REQUIRED",
            "area": "1.15 Ha"
        },
        {
            "id": "P_140",
            "label": "Khasra 140",
            "type": "parcel",
            "ulpin": "UP04-26N81E-0140",
            "risk": "VERIFIED_CLEAN",
            "area": "2.10 Ha"
        },
        {
            "id": "P_147",
            "label": "Khasra 147 (Talab)",
            "type": "parcel",
            "ulpin": "UP04-26N81E-0147",
            "risk": "HIGH_RISK",
            "area": "2.20 Ha"
        }
    ]

    # ============================================================
    # Person / Company / Institution Nodes
    # ============================================================

    entities = [
        {
            "id": "PER_RAMLAL",
            "label": "Ramlal Verma",
            "type": "person",
            "category": "OBC",
            "tag": "Disputed Owner"
        },
        {
            "id": "PER_SURESH",
            "label": "Suresh Verma",
            "type": "person",
            "category": "OBC",
            "tag": "Disputing Co-sharer"
        },
        {
            "id": "PER_RAMAKANT",
            "label": "Ramakant Shukla",
            "type": "person",
            "category": "General",
            "tag": "Syndicate Kingpin"
        },
        {
            "id": "ENT_APEX",
            "label": "Apex Agro Ltd",
            "type": "company",
            "category": "Shell Entity",
            "tag": "Shell Firm"
        },
        {
            "id": "ENT_SUN",
            "label": "Sun Infra Ventures",
            "type": "company",
            "category": "Shell Entity",
            "tag": "Shell Firm"
        },
        {
            "id": "PER_VIKAS",
            "label": "Vikas Yadav",
            "type": "person",
            "category": "BPL Card Holder",
            "tag": "Benami / Proxy Buyer"
        },
        {
            "id": "PER_SOMARU",
            "label": "Somaru Gond",
            "type": "person",
            "category": "Scheduled Tribe",
            "tag": "Protected Tribal Owner"
        },
        {
            "id": "PER_AGGARWAL",
            "label": "Manoj Aggarwal",
            "type": "person",
            "category": "General",
            "tag": "Non-Tribal Transferee"
        },
        {
            "id": "PER_RAMESHWAR",
            "label": "Rameshwar Prasad",
            "type": "person",
            "category": "General",
            "tag": "Co-sharer"
        },
        {
            "id": "PER_KAILASH",
            "label": "Kailash Nath Mishra",
            "type": "person",
            "category": "General",
            "tag": "Clean Title Holder"
        },
        {
            "id": "INST_PNB",
            "label": "Punjab National Bank",
            "type": "institution",
            "tag": "Commercial Bank"
        },
        {
            "id": "INST_AXIS",
            "label": "Axis Bank Ltd",
            "type": "institution",
            "tag": "Commercial Bank"
        },
        {
            "id": "COURT_SDM",
            "label": "SDM Sadar Revenue Court",
            "type": "court",
            "tag": "Injunction Authority"
        },
        {
            "id": "COURT_DM",
            "label": "Collector Tribal Court",
            "type": "court",
            "tag": "Tribal Welfare Authority"
        }
    ]

    # ============================================================
    # Add Nodes
    # ============================================================

    for parcel in parcels:
        G.add_node(
            parcel["id"],
            **parcel
        )

    for entity in entities:
        G.add_node(
            entity["id"],
            **entity
        )

    # ============================================================
    # Relationships / Edges
    # ============================================================

    edges = [

        # --------------------------------------------------------
        # Khasra 142
        # --------------------------------------------------------

        {
            "source": "PER_RAMLAL",
            "target": "P_142",
            "relation": "OWNS_RECORDED",
            "label": "Recorded Title"
        },
        {
            "source": "PER_SURESH",
            "target": "P_142",
            "relation": "CLAIMS_PARTITION",
            "label": "Disputed Claim"
        },
        {
            "source": "P_142",
            "target": "INST_PNB",
            "relation": "MORTGAGED_TO",
            "label": "Agri Loan Rs 25L"
        },
        {
            "source": "COURT_SDM",
            "target": "P_142",
            "relation": "STAY_ORDER_ACTIVE",
            "label": "Sec 116 Stay"
        },

        # --------------------------------------------------------
        # Khasra 143: Circular Trading Loop
        # --------------------------------------------------------

        {
            "source": "PER_RAMAKANT",
            "target": "ENT_APEX",
            "relation": "TRANSFERRED",
            "label": "Sale 2021 (Rs 1.2 Cr)"
        },
        {
            "source": "ENT_APEX",
            "target": "ENT_SUN",
            "relation": "TRANSFERRED",
            "label": "Sale 2022 (Rs 3.8 Cr)"
        },
        {
            "source": "ENT_SUN",
            "target": "PER_VIKAS",
            "relation": "TRANSFERRED",
            "label": "Sale 2023 (Rs 8.5 Cr)"
        },
        {
            "source": "PER_VIKAS",
            "target": "PER_RAMAKANT",
            "relation": "POWER_OF_ATTORNEY",
            "label": "Irrevocable PoA (Loop Closed!)"
        },
        {
            "source": "PER_VIKAS",
            "target": "P_143",
            "relation": "BENAMI_TITLE",
            "label": "Proxy Title"
        },
        {
            "source": "P_143",
            "target": "INST_AXIS",
            "relation": "MORTGAGED_TO",
            "label": "Collateral Rs 6.2 Cr"
        },

        # --------------------------------------------------------
        # Khasra 144: Statutory Violation
        # --------------------------------------------------------

        {
            "source": "PER_SOMARU",
            "target": "P_144",
            "relation": "STATUTORY_ALLOTTEE",
            "label": "1994 ST Patta"
        },
        {
            "source": "PER_AGGARWAL",
            "target": "P_144",
            "relation": "ILLEGAL_CONVEYANCE",
            "label": "Unapproved Sale 2023"
        },
        {
            "source": "COURT_DM",
            "target": "P_144",
            "relation": "RECALL_NOTICE",
            "label": "Sec 157-A Recall"
        },

        # --------------------------------------------------------
        # Clean Title
        # --------------------------------------------------------

        {
            "source": "PER_KAILASH",
            "target": "P_140",
            "relation": "VERIFIED_OWNERSHIP",
            "label": "Inherited Clean Title"
        }
    ]

    # ============================================================
    # Add Edges
    # ============================================================

    for edge in edges:
        G.add_edge(
            edge["source"],
            edge["target"],
            relation=edge["relation"],
            label=edge["label"]
        )

    # ============================================================
    # Circular Trading / Syndicate Detection
    # ============================================================

    detected_cycles = []

    try:
        # Convert MultiDiGraph to simple directed graph
        # for cycle analysis.
        simple_dg = nx.DiGraph()

        for source, target in G.edges():
            simple_dg.add_edge(
                source,
                target
            )

        cycles = list(
            nx.simple_cycles(simple_dg)
        )

        for cycle in cycles:

            # Ignore trivial self-cycles.
            if len(cycle) >= 3:

                detected_cycles.append({
                    "cycle_nodes": cycle,
                    "cycle_labels": [
                        G.nodes[node].get(
                            "label",
                            node
                        )
                        for node in cycle
                    ],
                    "type": "CIRCULAR_TRADING_SYNDICATE",
                    "severity": "CRITICAL",
                    "description": (
                        "Artificial valuation flipping loop: "
                        "Property transferred through intermediary "
                        "entities and returned via PoA to original "
                        "controller."
                    )
                })

    except Exception:
        # Graph analysis should never crash the API.
        pass

    # ============================================================
    # Benami / Proxy Ownership Detection
    # ============================================================

    degree_dict = dict(
        G.degree()
    )

    anomalies = list(
        detected_cycles
    )

    for node_id, degree in degree_dict.items():

        node_info = G.nodes[node_id]

        if (
            node_info.get("type") == "person"
            and "BPL" in str(
                node_info.get(
                    "category",
                    ""
                )
            )
        ):

            anomalies.append({
                "node": node_id,
                "label": node_info.get(
                    "label"
                ),
                "type": "BENAMI_PROXY_SUSPECT",
                "severity": "CRITICAL",
                "description": (
                    "Disproportionate asset holding: "
                    "BPL Card holder holds Rs 8.5 Cr "
                    "prime highway property (Khasra 143) "
                    "with loan pledge of Rs 6.2 Cr."
                )
            })

    # ============================================================
    # Serialize Nodes
    # ============================================================

    nodes_data = [
        {
            "id": node,
            **G.nodes[node]
        }
        for node in G.nodes()
    ]

    # ============================================================
    # Serialize Edges
    # ============================================================

    edges_data = [
        {
            "source": source,
            "target": target,
            **data
        }
        for source, target, data in G.edges(
            data=True
        )
    ]

    # ============================================================
    # API Response
    # ============================================================

    return {
        "nodes": nodes_data,
        "edges": edges_data,
        "anomalies": anomalies,
        "total_nodes": len(nodes_data),
        "total_edges": len(edges_data),
        "syndicates_detected": len(anomalies)
    }


# ================================================================
# Local Test
# ================================================================

if __name__ == "__main__":

    import json

    result = build_land_knowledge_graph()

    print(
        json.dumps(
            result,
            indent=2,
            ensure_ascii=False
        )
    )
