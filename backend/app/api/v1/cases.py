import json
from collections.abc import Iterator

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse

from app.api.dependencies import Principal, current_principal, repository
from app.models.schemas import CaseRecord, CaseSummary, Role
from app.repositories.base import Repository


router = APIRouter(prefix="/cases", tags=["cases"])


def _case_or_404(case_id: str, user: Principal, repo: Repository) -> CaseRecord:
    case = repo.get_case(case_id)
    if case is None:
        raise HTTPException(status_code=404, detail="Case not found.")
    if case.owner_uid != user.uid and user.role != Role.ADMIN:
        raise HTTPException(status_code=404, detail="Case not found.")
    return case


def _summary(case: CaseRecord) -> CaseSummary:
    return CaseSummary(id=case.id, title=case.title, type=case.type, status=case.status, created_at=case.created_at)


@router.get("", response_model=list[CaseSummary])
def list_cases(
    user: Principal = Depends(current_principal),
    repo: Repository = Depends(repository),
) -> list[CaseSummary]:
    records = repo.list_cases() if user.role == Role.ADMIN else repo.list_cases(user.uid)
    return [_summary(case) for case in records]


@router.get("/{case_id}", response_model=CaseSummary)
def get_case(
    case_id: str,
    user: Principal = Depends(current_principal),
    repo: Repository = Depends(repository),
) -> CaseSummary:
    return _summary(_case_or_404(case_id, user, repo))


@router.get("/{case_id}/events")
def case_events(
    case_id: str,
    user: Principal = Depends(current_principal),
    repo: Repository = Depends(repository),
) -> StreamingResponse:
    case = _case_or_404(case_id, user, repo)
    match_count = len(repo.list_matches(case.id))

    def events() -> Iterator[str]:
        for name, result in (
            ("intake", "Report details validated"),
            ("matching", f"Candidate search complete; {match_count} compatible item(s) found"),
        ):
            payload = {"agent": name, "status": "done", "result": result, "case_id": case.id}
            yield f"event: agent\ndata: {json.dumps(payload)}\n\n"

    return StreamingResponse(
        events(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
