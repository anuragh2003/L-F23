import heapq
import json
from pathlib import Path


_GRAPH_PATH = Path(__file__).resolve().parents[1] / "data" / "campus_zones.json"
_GRAPH: dict[str, dict[str, int]] = json.loads(_GRAPH_PATH.read_text(encoding="utf-8"))


def walking_minutes(start: str, destination: str) -> int | None:
    if start not in _GRAPH or destination not in _GRAPH:
        return None
    queue = [(0, start)]
    best = {start: 0}
    while queue:
        minutes, zone = heapq.heappop(queue)
        if zone == destination:
            return minutes
        if minutes > best[zone]:
            continue
        for neighbor, cost in _GRAPH[zone].items():
            candidate = minutes + cost
            if candidate < best.get(neighbor, 1_000_000):
                best[neighbor] = candidate
                heapq.heappush(queue, (candidate, neighbor))
    return None


def location_score(start: str, destination: str) -> float:
    distance = walking_minutes(start, destination)
    if distance is None:
        return 0.0
    return max(0.0, min(1.0, 1.0 - distance / 30.0))
