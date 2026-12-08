from datetime import datetime
from enum import StrEnum
from typing import Any

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class Role(StrEnum):
    OWNER = "owner"
    FINDER = "finder"
    ADMIN = "admin"


class ItemType(StrEnum):
    LOST = "lost"
    FOUND = "found"


class CaseStatus(StrEnum):
    REPORTED = "reported"
    MATCHED = "matched"
    VERIFYING = "verifying"
    VERIFIED = "verified"
    READY_FOR_PICKUP = "ready_for_pickup"
    CLOSED = "closed"
    NEEDS_REVIEW = "needs_review"


class UserRecord(BaseModel):
    model_config = ConfigDict(extra="forbid")

    uid: str
    email: EmailStr
    name: str
    role: Role = Role.OWNER
    password_salt: str
    password_hash: str
    created_at: datetime


class PublicUser(BaseModel):
    uid: str
    email: EmailStr
    name: str
    role: Role


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=256)


class SignupRequest(LoginRequest):
    name: str = Field(min_length=1, max_length=120)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: PublicUser


class ReportFields(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    description: str = Field(min_length=3, max_length=2000)
    category: str = Field(min_length=2, max_length=80)
    zone: str = Field(min_length=2, max_length=120)
    occurred_at: datetime
    attributes: dict[str, Any] = Field(default_factory=dict)
    hidden_details: dict[str, Any] = Field(default_factory=dict)


class ItemRecord(BaseModel):
    id: str
    case_id: str
    type: ItemType
    title: str
    description: str
    category: str
    zone: str
    occurred_at: datetime
    attributes: dict[str, Any] = Field(default_factory=dict)
    owner_uid: str
    status: CaseStatus = CaseStatus.REPORTED
    private_image_paths: list[str] = Field(default_factory=list)
    blurred_image_paths: list[str] = Field(default_factory=list)
    hidden_details: dict[str, Any] = Field(default_factory=dict)
    created_at: datetime


class CaseRecord(BaseModel):
    id: str
    owner_uid: str
    item_id: str
    type: ItemType
    title: str
    status: CaseStatus = CaseStatus.REPORTED
    created_at: datetime


class CaseSummary(BaseModel):
    id: str
    title: str
    type: ItemType
    status: CaseStatus
    created_at: datetime


class MatchBreakdown(BaseModel):
    visual: float = 0
    text: float = 0
    location: float = 0
    time: float = 0
    reason: str = ""


class MatchRecord(BaseModel):
    id: str
    case_id: str
    found_item_id: str
    score: float
    breakdown: MatchBreakdown
    status: str = "possible"
    created_at: datetime


class PublicMatch(BaseModel):
    id: str
    case_id: str
    title: str
    score: float
    breakdown: MatchBreakdown
    status: str
    blurred_image_path: str | None = None


class VerificationRecord(BaseModel):
    id: str
    match_id: str
    case_id: str
    owner_uid: str
    questions: list[str]
    answers: list[str]
    attempts: int = 0
    status: str = "pending"
    created_at: datetime


class VerificationStart(BaseModel):
    verification_id: str
    questions: list[str]


class AnswerSubmission(BaseModel):
    answers: list[str] = Field(min_length=1, max_length=5)


class ClaimDecision(BaseModel):
    decision: str = Field(pattern="^(approve|reject)$")
    reason: str = Field(min_length=3, max_length=500)


class VerificationResult(BaseModel):
    status: str
    attempts_left: int


class PickupRecord(BaseModel):
    id: str
    case_id: str
    owner_uid: str
    token_hash: str
    expires_at: datetime
    used_at: datetime | None = None


class PickupPass(BaseModel):
    token: str
    expires_at: datetime
    desk: str = "Library Security Desk"


class CustodyEvent(BaseModel):
    id: str
    case_id: str
    event_type: str
    actor_uid: str
    occurred_at: datetime
    previous_hash: str
    event_hash: str
