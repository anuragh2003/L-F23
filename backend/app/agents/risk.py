from dataclasses import dataclass
from enum import StrEnum


class RiskLevel(StrEnum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


@dataclass(frozen=True)
class RiskSignals:
    failed_attempts: int = 0
    simultaneous_claims: int = 0
    description_mismatch: bool = False
    account_age_days: int = 365


@dataclass(frozen=True)
class RiskAssessment:
    level: RiskLevel
    reasons: tuple[str, ...]


def assess_risk(signals: RiskSignals) -> RiskAssessment:
    reasons: list[str] = []
    if signals.failed_attempts >= 3:
        reasons.append("verification attempts exhausted")
    if signals.simultaneous_claims >= 4:
        reasons.append("many simultaneous claims")
    if signals.description_mismatch:
        reasons.append("reported details conflict with the found item")
    if signals.account_age_days < 2:
        reasons.append("new account")
    if signals.failed_attempts >= 3 or signals.simultaneous_claims >= 4:
        return RiskAssessment(RiskLevel.HIGH, tuple(reasons))
    if reasons:
        return RiskAssessment(RiskLevel.MEDIUM, tuple(reasons))
    return RiskAssessment(RiskLevel.LOW, ())
