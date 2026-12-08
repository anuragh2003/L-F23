import json
import uuid
from datetime import UTC, datetime
from json import JSONDecodeError

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from pydantic import ValidationError

from app.agents.matching import match_new_item
from app.api.dependencies import Principal, current_principal, repository
from app.models.schemas import CaseRecord, CaseStatus, CaseSummary, ItemRecord, ItemType, ReportFields, Role
from app.repositories.base import Repository


router = APIRouter(prefix="/reports", tags=["reports"])


def _json_field(value: str, field: str) -> dict:
    try:
        data = json.loads(value)
    except JSONDecodeError as error:
        raise HTTPException(status_code=422, detail=f"{field} must be a JSON object.") from error
    if not isinstance(data, dict):
        raise HTTPException(status_code=422, detail=f"{field} must be a JSON object.")
    return data


@router.post("/{item_type}", response_model=CaseSummary, status_code=201)
async def create_report(
    item_type: ItemType,
    request: Request,
    title: str = Form(...),
    description: str = Form(...),
    category: str = Form(...),
    zone: str = Form(...),
    occurred_at: datetime = Form(...),
    attributes: str = Form("{}"),
    hidden_details: str = Form("{}"),
    images: list[UploadFile] = File(default=[]),
    user: Principal = Depends(current_principal),
    repo: Repository = Depends(repository),
) -> CaseSummary:
    if user.role == Role.ADMIN:
        raise HTTPException(status_code=403, detail="Admin accounts cannot submit item reports.")
    if len(images) > 3:
        raise HTTPException(status_code=413, detail="A report may include at most three images.")
    if item_type == ItemType.LOST and hidden_details not in ("", "{}"):
        raise HTTPException(status_code=422, detail="Private recovery details are only accepted for found items.")
    try:
        fields = ReportFields(
            title=title,
            description=description,
            category=category,
            zone=zone,
            occurred_at=occurred_at,
            attributes=_json_field(attributes, "attributes"),
            hidden_details=_json_field(hidden_details, "hidden_details"),
        )
    except ValidationError as error:
        raise HTTPException(status_code=422, detail="Report fields are invalid.") from error

    private_paths: list[str] = []
    blurred_paths: list[str] = []
    for image in images:
        raw = await image.read(request.app.state.settings.max_upload_bytes + 1)
        try:
            private_path, blurred_path = request.app.state.storage.save_upload(raw)
        except ValueError as error:
            raise HTTPException(status_code=415, detail=str(error)) from error
        private_paths.append(private_path)
        blurred_paths.append(blurred_path)
    now = datetime.now(UTC)
    case_id = str(uuid.uuid4())
    item_id = str(uuid.uuid4())
    item = ItemRecord(
        id=item_id,
        case_id=case_id,
        type=item_type,
        title=fields.title,
        description=fields.description,
        category=fields.category,
        zone=fields.zone,
        occurred_at=fields.occurred_at,
        attributes=fields.attributes,
        owner_uid=user.uid,
        status=CaseStatus.REPORTED,
        private_image_paths=private_paths,
        blurred_image_paths=blurred_paths,
        hidden_details=fields.hidden_details if item_type == ItemType.FOUND else {},
        created_at=now,
    )
    case = CaseRecord(
        id=case_id,
        owner_uid=user.uid,
        item_id=item_id,
        type=item_type,
        title=fields.title,
        status=CaseStatus.REPORTED,
        created_at=now,
    )
    repo.save_item(item)
    repo.save_case(case)
    match_new_item(item, repo)
    saved_case = repo.get_case(case.id) or case
    return CaseSummary(
        id=saved_case.id,
        title=saved_case.title,
        type=saved_case.type,
        status=saved_case.status,
        created_at=saved_case.created_at,
    )
