import uuid
from datetime import UTC, datetime

from app.models.schemas import CaseStatus, ItemRecord, ItemType, MatchBreakdown, MatchRecord
from app.repositories.base import Repository
from app.scoring.matcher import ScorableItem, prefilter_candidates, score_pair


def run_matching(
    lost: ScorableItem,
    found: ScorableItem,
    visual_similarity: float | None,
) -> tuple[float, MatchBreakdown]:
    result = score_pair(lost, found, visual_similarity)
    return result.score, result.breakdown


def match_new_item(item: ItemRecord, repository: Repository) -> list[MatchRecord]:
    matches: list[MatchRecord] = []
    for candidate in repository.list_items():
        if candidate.id == item.id or candidate.type == item.type:
            continue
        lost_item, found_item = (item, candidate) if item.type == ItemType.LOST else (candidate, item)
        lost, found = _scorable(lost_item), _scorable(found_item)
        if not prefilter_candidates(lost, [found]):
            continue
        scored = score_pair(lost, found, None)
        match = MatchRecord(
            id=str(uuid.uuid4()),
            case_id=lost_item.case_id,
            found_item_id=found_item.id,
            score=scored.score,
            breakdown=scored.breakdown,
            created_at=datetime.now(UTC),
        )
        repository.save_match(match)
        case = repository.get_case(lost_item.case_id)
        if case is not None and case.status == CaseStatus.REPORTED:
            case.status = CaseStatus.MATCHED
            repository.save_case(case)
        matches.append(match)
    return matches


def _scorable(item: ItemRecord) -> ScorableItem:
    return ScorableItem(
        title=item.title,
        description=item.description,
        category=item.category,
        zone=item.zone,
        occurred_at=item.occurred_at,
        attributes=item.attributes,
    )
