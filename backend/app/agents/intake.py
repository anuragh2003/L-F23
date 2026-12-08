from dataclasses import dataclass

from app.services.gemini_client import ExtractedItem, GeminiClient


@dataclass(frozen=True)
class IntakeResult:
    extracted: ExtractedItem
    direct_owner_recovery: bool


def run_intake(client: GeminiClient, description: str, image: bytes | None = None) -> IntakeResult:
    extracted = client.extract_item(description, image)
    return IntakeResult(extracted=extracted, direct_owner_recovery=extracted.is_identity_card)
