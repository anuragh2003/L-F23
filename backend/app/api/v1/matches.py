import secrets
import uuid
from datetime import UTC, datetime, timedelta
from hashlib import sha256

from fastapi import APIRouter, Depends, HTTPException, Request

from app.api.dependencies import Principal, admin_principal, current_principal, repository
from app.models.schemas import (
    AnswerSubmission,
    CaseStatus,
    ClaimDecision,
    CustodyEvent,
    MatchRecord,
    PickupPass,
    PickupRecord,
    PublicMatch,
    Role,
    VerificationRecord,
    VerificationResult,
    VerificationStart,
)
from app.repositories.base import Repository
from app.services.custody_log import append_custody_event


router = APIRouter(tags=["matches", "verification", "pickup"])


def _match(match_id: str, repo: Repository) -> MatchRecord:
    record = repo.get_match(match_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Match not found.")
    return record


def _owned_case(case_id: str, user: Principal, repo: Repository):
    case = repo.get_case(case_id)
    if case is None or (case.owner_uid != user.uid and user.role != Role.ADMIN):
        raise HTTPException(status_code=404, detail="Case not found.")
    return case


def _public_match(match: MatchRecord, repo: Repository) -> PublicMatch:
    item = repo.get_item(match.found_item_id)
    return PublicMatch(
        id=match.id,
        case_id=match.case_id,
        title=item.title if item else "Found item",
        score=match.score,
        breakdown=match.breakdown,
        status=match.status,
        blurred_image_path=f"/api/v1/media/items/{item.id}/blurred"
        if item and item.blurred_image_paths else None,
    )


@router.get("/cases/{case_id}/matches", response_model=list[PublicMatch])
def list_matches(
    case_id: str,
    user: Principal = Depends(current_principal),
    repo: Repository = Depends(repository),
) -> list[PublicMatch]:
    _owned_case(case_id, user, repo)
    return [_public_match(match, repo) for match in repo.list_matches(case_id)]


@router.get("/matches/{match_id}", response_model=PublicMatch)
def get_match(
    match_id: str,
    user: Principal = Depends(current_principal),
    repo: Repository = Depends(repository),
) -> PublicMatch:
    match = _match(match_id, repo)
    _owned_case(match.case_id, user, repo)
    return _public_match(match, repo)


@router.post("/matches/{match_id}/verification", response_model=VerificationStart, status_code=201)
def start_verification(
    match_id: str,
    request: Request,
    user: Principal = Depends(current_principal),
    repo: Repository = Depends(repository),
) -> VerificationStart:
    match = _match(match_id, repo)
    case = _owned_case(match.case_id, user, repo)
    found = repo.get_item(match.found_item_id)
    if found is None:
        raise HTTPException(status_code=404, detail="Found item not found.")
    from app.agents.interrogator import create_questions

    try:
        question_set = create_questions(request.app.state.gemini, {
            key: str(value)
            for key, value in found.hidden_details.items()
            if isinstance(value, (str, int, float))
        })
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error)) from error
    questions = [question.prompt for question in question_set]
    answers = [question.expected_answer for question in question_set]
    verification_id = str(uuid.uuid4())
    repo.save_verification(VerificationRecord(
        id=verification_id,
        match_id=match.id,
        case_id=case.id,
        owner_uid=user.uid,
        questions=questions,
        answers=answers,
        created_at=datetime.now(UTC),
    ))
    case.status = CaseStatus.VERIFYING
    repo.save_case(case)
    return VerificationStart(verification_id=verification_id, questions=questions)


@router.post("/verifications/{verification_id}/answers", response_model=VerificationResult)
def submit_answers(
    verification_id: str,
    payload: AnswerSubmission,
    user: Principal = Depends(current_principal),
    repo: Repository = Depends(repository),
) -> VerificationResult:
    verification = repo.get_verification(verification_id)
    if verification is None or verification.owner_uid != user.uid:
        raise HTTPException(status_code=404, detail="Verification not found.")
    if verification.status != "pending":
        raise HTTPException(status_code=409, detail="Verification is no longer accepting answers.")
    verification.attempts += 1
    normalized = [value.strip().casefold() for value in payload.answers]
    expected = [value.strip().casefold() for value in verification.answers[:len(normalized)]]
    verified = len(normalized) == len(expected) and all(
        secrets.compare_digest(actual, answer) for actual, answer in zip(normalized, expected, strict=True)
    )
    case = repo.get_case(verification.case_id)
    if verified:
        verification.status = "verified"
        if case:
            case.status = CaseStatus.VERIFIED
            repo.save_case(case)
    elif verification.attempts >= 3:
        verification.status = "needs_review"
        if case:
            case.status = CaseStatus.NEEDS_REVIEW
            repo.save_case(case)
    repo.save_verification(verification)
    result = "verified" if verified else verification.status
    return VerificationResult(status=result, attempts_left=max(0, 3 - verification.attempts))


@router.get("/cases/{case_id}/pickup", response_model=PickupPass)
def issue_pickup_pass(
    case_id: str,
    request: Request,
    user: Principal = Depends(current_principal),
    repo: Repository = Depends(repository),
) -> PickupPass:
    case = _owned_case(case_id, user, repo)
    if case.status not in {CaseStatus.VERIFIED, CaseStatus.READY_FOR_PICKUP}:
        raise HTTPException(status_code=409, detail="Ownership must be verified before pickup.")
    expires = datetime.now(UTC) + timedelta(hours=24)
    qr_tokens = request.app.state.qr_tokens
    token = qr_tokens.issue(case.id, expires)
    pickup = PickupRecord(
        id=str(uuid.uuid4()),
        case_id=case.id,
        owner_uid=user.uid,
        token_hash=qr_tokens.token_hash(token),
        expires_at=expires,
    )
    repo.save_pickup(pickup)
    case.status = CaseStatus.READY_FOR_PICKUP
    repo.save_case(case)
    return PickupPass(token=token, expires_at=expires)


@router.post("/handoff/scan")
def scan_pickup_token(
    payload: dict[str, str],
    request: Request,
    user: Principal = Depends(admin_principal),
    repo: Repository = Depends(repository),
) -> dict[str, str]:
    token = payload.get("token", "")
    qr_tokens = request.app.state.qr_tokens
    if not qr_tokens.is_valid(token):
        raise HTTPException(status_code=410, detail="Pickup pass is invalid or expired.")
    pickup_hash = sha256(token.encode()).hexdigest()
    pickup = next((entry for entry in repo.list_pickups() if secrets.compare_digest(entry.token_hash, pickup_hash)), None)
    now = datetime.now(UTC)
    if pickup is None or pickup.used_at is not None or pickup.expires_at <= now:
        raise HTTPException(status_code=410, detail="Pickup pass is invalid, expired, or already used.")
    case = repo.get_case(pickup.case_id)
    if case is None or case.status != CaseStatus.READY_FOR_PICKUP:
        raise HTTPException(status_code=409, detail="Case is not ready for handoff.")
    append_custody_event(repo, case.id, "handoff", user.uid, now)
    pickup.used_at = now
    repo.save_pickup(pickup)
    case.status = CaseStatus.CLOSED
    repo.save_case(case)
    return {"case_id": case.id, "status": "closed"}


@router.get("/admin/queue")
def admin_queue(
    user: Principal = Depends(admin_principal),
    repo: Repository = Depends(repository),
) -> list[dict[str, str]]:
    return [
        {"id": case.id, "title": case.title, "status": case.status.value}
        for case in repo.list_cases()
        if case.status == CaseStatus.NEEDS_REVIEW
    ]


@router.post("/admin/claims/{case_id}/decision")
def decide_claim(
    case_id: str,
    payload: ClaimDecision,
    user: Principal = Depends(admin_principal),
    repo: Repository = Depends(repository),
) -> dict[str, str]:
    case = repo.get_case(case_id)
    if case is None or case.status != CaseStatus.NEEDS_REVIEW:
        raise HTTPException(status_code=404, detail="Review case not found.")
    case.status = CaseStatus.READY_FOR_PICKUP if payload.decision == "approve" else CaseStatus.CLOSED
    repo.save_case(case)
    return {"case_id": case.id, "status": case.status.value}


@router.get("/admin/kpis")
def admin_kpis(
    user: Principal = Depends(admin_principal),
    repo: Repository = Depends(repository),
) -> dict[str, int]:
    cases = repo.list_cases()
    return {
        "total_cases": len(cases),
        "needs_review": sum(case.status == CaseStatus.NEEDS_REVIEW for case in cases),
        "ready_for_pickup": sum(case.status == CaseStatus.READY_FOR_PICKUP for case in cases),
        "closed": sum(case.status == CaseStatus.CLOSED for case in cases),
    }


@router.get("/admin/hotspots")
def admin_hotspots(
    user: Principal = Depends(admin_principal),
    repo: Repository = Depends(repository),
) -> list[dict[str, int | str]]:
    counts: dict[str, int] = {}
    for item in repo.list_items():
        counts[item.zone] = counts.get(item.zone, 0) + 1
    return [{"zone": zone, "reports": count} for zone, count in sorted(counts.items())]


@router.get("/admin/cases/{case_id}/custody")
def custody_log(
    case_id: str,
    user: Principal = Depends(admin_principal),
    repo: Repository = Depends(repository),
) -> list[CustodyEvent]:
    if repo.get_case(case_id) is None:
        raise HTTPException(status_code=404, detail="Case not found.")
    return repo.list_custody_events(case_id)
