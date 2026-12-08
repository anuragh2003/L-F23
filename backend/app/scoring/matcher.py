import re
from dataclasses import dataclass
from datetime import datetime

from app.models.schemas import MatchBreakdown
from app.scoring.config import MAX_MATCH_WINDOW_HOURS, WEIGHTS
from app.scoring.time_decay import time_score
from app.scoring.zones import location_score


@dataclass(frozen=True)
class ScorableItem:
    title: str
    description: str
    category: str
    zone: str
    occurred_at: datetime
    attributes: dict[str, object]


@dataclass(frozen=True)
class ScoredMatch:
    score: float
    breakdown: MatchBreakdown


def text_similarity(lost: ScorableItem, found: ScorableItem) -> float:
    left = _tokens(" ".join((lost.title, lost.description, *map(str, lost.attributes.values()))))
    right = _tokens(" ".join((found.title, found.description, *map(str, found.attributes.values()))))
    union = left | right
    return len(left & right) / len(union) if union else 0.0


def prefilter_candidates(lost: ScorableItem, found_items: list[ScorableItem]) -> list[ScorableItem]:
    return [
        item for item in found_items
        if item.category.casefold() == lost.category.casefold()
        and abs((item.occurred_at - lost.occurred_at).total_seconds()) <= MAX_MATCH_WINDOW_HOURS * 3600
    ]


def score_pair(lost: ScorableItem, found: ScorableItem, visual_similarity: float | None) -> ScoredMatch:
    visual = _bounded(visual_similarity) if visual_similarity is not None else 0.0
    text = text_similarity(lost, found)
    location = location_score(lost.zone, found.zone)
    timing = time_score(lost.occurred_at, found.occurred_at)
    values = {
        "visual": visual,
        "text": text,
        "location": location,
        "time": timing,
    }
    active_weights = {
        factor: weight for factor, weight in WEIGHTS.items()
        if factor != "visual" or visual_similarity is not None
    }
    weight_total = sum(active_weights.values())
    score = 100 * sum(active_weights[factor] * value for factor, value in values.items()) / weight_total
    return ScoredMatch(
        score=round(score, 2),
        breakdown=MatchBreakdown(
            visual=round(visual * 100, 1),
            text=round(text * 100, 1),
            location=round(location * 100, 1),
            time=round(timing * 100, 1),
            reason=_reason(visual, text, location, timing),
        ),
    )


def _tokens(text: str) -> set[str]:
    return {
        token for token in re.findall(r"[a-z0-9]+", text.casefold())
        if len(token) > 1
    }


def _bounded(value: float) -> float:
    return min(1.0, max(0.0, value))


def _reason(visual: float, text: float, location: float, timing: float) -> str:
    strongest = max(
        (("visual details", visual), ("description", text), ("nearby location", location), ("report timing", timing)),
        key=lambda item: item[1],
    )[0]
    return f"The strongest signal is {strongest}; confirm ownership with private details."
