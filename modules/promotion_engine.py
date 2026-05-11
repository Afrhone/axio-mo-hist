#!/usr/bin/env python3
"""Small local promotion engine based on the Mohist scoring profile."""
import json
from pathlib import Path

WEIGHTS = {
    'traceability': 0.30,
    'peer_validation': 0.20,
    'mentor_validation': 0.20,
    'collective_benefit': 0.20,
    'contextual_relevance': 0.10,
}

def score(item):
    return round(sum(item.get(k, 0) * v for k, v in WEIGHTS.items()), 4)

if __name__ == '__main__':
    sample = [
        {'id':'kn_1','traceability':0.9,'peer_validation':0.7,'mentor_validation':0.9,'collective_benefit':0.8,'contextual_relevance':0.6},
        {'id':'kn_2','traceability':0.8,'peer_validation':0.4,'mentor_validation':0.6,'collective_benefit':0.9,'contextual_relevance':0.9},
    ]
    out = [{'id':x['id'],'score':score(x)} for x in sample]
    print(json.dumps(out, indent=2))
