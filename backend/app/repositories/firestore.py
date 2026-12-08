from typing import Any

from app.models.schemas import CaseRecord, CustodyEvent, ItemRecord, MatchRecord, PickupRecord, UserRecord, VerificationRecord


class FirestoreRepository:
    """Firestore adapter; the google client is loaded only when live mode is selected."""

    def __init__(self, project: str | None = None) -> None:
        from google.cloud import firestore

        self.client = firestore.Client(project=project)

    def _get(self, collection: str, key: str, model: type[Any]) -> Any | None:
        record = self.client.collection(collection).document(key).get()
        return model.model_validate(record.to_dict()) if record.exists else None

    def _save(self, collection: str, key: str, record: Any) -> None:
        self.client.collection(collection).document(key).set(record.model_dump(mode="json"))

    def _list(self, collection: str, model: type[Any]) -> list[Any]:
        return [model.model_validate(item.to_dict()) for item in self.client.collection(collection).stream()]

    def get_user_by_email(self, email: str) -> UserRecord | None:
        results = list(self.client.collection("users").where("email", "==", email.lower()).limit(1).stream())
        return UserRecord.model_validate(results[0].to_dict()) if results else None

    def save_user(self, user: UserRecord) -> None:
        self._save("users", user.uid, user)

    def get_user(self, uid: str) -> UserRecord | None:
        return self._get("users", uid, UserRecord)

    def save_item(self, item: ItemRecord) -> None:
        self._save("items", item.id, item)

    def get_item(self, item_id: str) -> ItemRecord | None:
        return self._get("items", item_id, ItemRecord)

    def list_items(self) -> list[ItemRecord]:
        return self._list("items", ItemRecord)

    def save_case(self, case: CaseRecord) -> None:
        self._save("cases", case.id, case)

    def get_case(self, case_id: str) -> CaseRecord | None:
        return self._get("cases", case_id, CaseRecord)

    def list_cases(self, owner_uid: str | None = None) -> list[CaseRecord]:
        query = self.client.collection("cases")
        if owner_uid is not None:
            query = query.where("owner_uid", "==", owner_uid)
        return [CaseRecord.model_validate(item.to_dict()) for item in query.stream()]

    def save_match(self, match: MatchRecord) -> None:
        self._save("matches", match.id, match)

    def get_match(self, match_id: str) -> MatchRecord | None:
        return self._get("matches", match_id, MatchRecord)

    def list_matches(self, case_id: str) -> list[MatchRecord]:
        query = self.client.collection("matches").where("case_id", "==", case_id)
        return sorted(
            (MatchRecord.model_validate(item.to_dict()) for item in query.stream()),
            key=lambda match: match.score,
            reverse=True,
        )

    def save_verification(self, verification: VerificationRecord) -> None:
        self._save("verifications", verification.id, verification)

    def get_verification(self, verification_id: str) -> VerificationRecord | None:
        return self._get("verifications", verification_id, VerificationRecord)

    def save_pickup(self, pickup: PickupRecord) -> None:
        self._save("pickups", pickup.id, pickup)

    def get_pickup(self, pickup_id: str) -> PickupRecord | None:
        return self._get("pickups", pickup_id, PickupRecord)

    def list_pickups(self) -> list[PickupRecord]:
        return self._list("pickups", PickupRecord)

    def save_custody_event(self, event: CustodyEvent) -> None:
        self._save("custody_events", event.id, event)

    def list_custody_events(self, case_id: str) -> list[CustodyEvent]:
        query = self.client.collection("custody_events").where("case_id", "==", case_id)
        return sorted(
            (CustodyEvent.model_validate(item.to_dict()) for item in query.stream()),
            key=lambda event: event.occurred_at,
        )
