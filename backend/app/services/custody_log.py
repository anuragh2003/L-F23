import hashlib
import uuid
from datetime import UTC, datetime

from app.models.schemas import CustodyEvent
from app.repositories.base import Repository


def append_custody_event(
    repository: Repository,
    case_id: str,
    event_type: str,
    actor_uid: str,
    occurred_at: datetime | None = None,
) -> CustodyEvent:
    timestamp = occurred_at or datetime.now(UTC)
    entries = repository.list_custody_events(case_id)
    previous_hash = entries[-1].event_hash if entries else "0" * 64
    event_id = str(uuid.uuid4())
    event_hash = _event_hash(previous_hash, case_id, event_type, actor_uid, timestamp)
    event = CustodyEvent(
        id=event_id,
        case_id=case_id,
        event_type=event_type,
        actor_uid=actor_uid,
        occurred_at=timestamp,
        previous_hash=previous_hash,
        event_hash=event_hash,
    )
    repository.save_custody_event(event)
    return event


def verify_custody_chain(events: list[CustodyEvent]) -> bool:
    previous_hash = "0" * 64
    for event in events:
        if event.previous_hash != previous_hash:
            return False
        expected = _event_hash(
            previous_hash,
            event.case_id,
            event.event_type,
            event.actor_uid,
            event.occurred_at,
        )
        if event.event_hash != expected:
            return False
        previous_hash = event.event_hash
    return True


def _event_hash(
    previous_hash: str,
    case_id: str,
    event_type: str,
    actor_uid: str,
    occurred_at: datetime,
) -> str:
    material = f"{previous_hash}:{case_id}:{event_type}:{actor_uid}:{occurred_at.isoformat()}"
    return hashlib.sha256(material.encode()).hexdigest()
