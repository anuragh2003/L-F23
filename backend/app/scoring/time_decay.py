from datetime import datetime
from math import exp

from app.scoring.config import MIN_REVERSE_TIME_SCORE, TIME_DECAY_HOURS


def time_score(lost_at: datetime, found_at: datetime) -> float:
    delta_hours = (found_at - lost_at).total_seconds() / 3600
    if delta_hours < 0:
        return MIN_REVERSE_TIME_SCORE
    return exp(-delta_hours / TIME_DECAY_HOURS)
