#!/usr/bin/env python3
"""Simulation-only SQD style probability mixer.
This is not quantum computing and should not be treated as a security primitive.
"""
from math import exp

def normalize(values):
    s = sum(values) or 1.0
    return [v/s for v in values]

def soft_entropy_gate(scores, temperature=1.0):
    exps = [exp(s/max(temperature, 1e-9)) for s in scores]
    return normalize(exps)

if __name__ == '__main__':
    print(soft_entropy_gate([0.45, 0.72, 0.91], temperature=0.8))
