from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse

from app.api.dependencies import Principal, current_principal, repository
from app.models.schemas import Role
from app.repositories.base import Repository


router = APIRouter(prefix="/media", tags=["media"])


@router.get("/items/{item_id}/blurred")
def blurred_item_image(
    item_id: str,
    request: Request,
    user: Principal = Depends(current_principal),
    repo: Repository = Depends(repository),
) -> FileResponse:
    item = repo.get_item(item_id)
    case = repo.get_case(item.case_id) if item else None
    if item is None or case is None:
        raise HTTPException(status_code=404, detail="Image not found.")
    has_match_access = any(
        match.found_item_id == item_id
        and (matched_case := repo.get_case(match.case_id)) is not None
        and matched_case.owner_uid == user.uid
        for case_record in repo.list_cases(user.uid)
        for match in repo.list_matches(case_record.id)
    )
    if case.owner_uid != user.uid and user.role != Role.ADMIN and not has_match_access:
        raise HTTPException(status_code=404, detail="Image not found.")
    if not item.blurred_image_paths:
        raise HTTPException(status_code=404, detail="Image not found.")
    path = item.blurred_image_paths[0]
    storage_root = request.app.state.settings.storage_dir.resolve()
    image_path = Path(path).resolve()
    if storage_root not in image_path.parents or not image_path.is_file():
        raise HTTPException(status_code=404, detail="Image not found.")
    return FileResponse(
        image_path,
        media_type="image/jpeg",
        filename="blurred-item.jpg",
        headers={"Cache-Control": "private, no-store"},
    )
