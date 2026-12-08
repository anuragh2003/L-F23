from app.models.schemas import CaseRecord, CustodyEvent, ItemRecord, MatchRecord, PickupRecord, UserRecord, VerificationRecord


class InMemoryRepository:
    def __init__(self) -> None:
        self.users: dict[str, UserRecord] = {}
        self.users_by_email: dict[str, str] = {}
        self.items: dict[str, ItemRecord] = {}
        self.cases: dict[str, CaseRecord] = {}
        self.matches: dict[str, MatchRecord] = {}
        self.verifications: dict[str, VerificationRecord] = {}
        self.pickups: dict[str, PickupRecord] = {}
        self.custody_events: dict[str, CustodyEvent] = {}

    def get_user_by_email(self, email: str) -> UserRecord | None:
        uid = self.users_by_email.get(email.lower())
        return self.users.get(uid) if uid else None

    def save_user(self, user: UserRecord) -> None:
        self.users[user.uid] = user
        self.users_by_email[str(user.email).lower()] = user.uid

    def get_user(self, uid: str) -> UserRecord | None:
        return self.users.get(uid)

    def save_item(self, item: ItemRecord) -> None:
        self.items[item.id] = item

    def get_item(self, item_id: str) -> ItemRecord | None:
        return self.items.get(item_id)

    def list_items(self) -> list[ItemRecord]:
        return list(self.items.values())

    def save_case(self, case: CaseRecord) -> None:
        self.cases[case.id] = case

    def get_case(self, case_id: str) -> CaseRecord | None:
        return self.cases.get(case_id)

    def list_cases(self, owner_uid: str | None = None) -> list[CaseRecord]:
        cases = list(self.cases.values())
        if owner_uid is not None:
            cases = [case for case in cases if case.owner_uid == owner_uid]
        return sorted(cases, key=lambda case: case.created_at, reverse=True)

    def save_match(self, match: MatchRecord) -> None:
        self.matches[match.id] = match

    def get_match(self, match_id: str) -> MatchRecord | None:
        return self.matches.get(match_id)

    def list_matches(self, case_id: str) -> list[MatchRecord]:
        return sorted(
            (match for match in self.matches.values() if match.case_id == case_id),
            key=lambda match: match.score,
            reverse=True,
        )

    def save_verification(self, verification: VerificationRecord) -> None:
        self.verifications[verification.id] = verification

    def get_verification(self, verification_id: str) -> VerificationRecord | None:
        return self.verifications.get(verification_id)

    def save_pickup(self, pickup: PickupRecord) -> None:
        self.pickups[pickup.id] = pickup

    def get_pickup(self, pickup_id: str) -> PickupRecord | None:
        return self.pickups.get(pickup_id)

    def list_pickups(self) -> list[PickupRecord]:
        return list(self.pickups.values())

    def save_custody_event(self, event: CustodyEvent) -> None:
        self.custody_events[event.id] = event

    def list_custody_events(self, case_id: str) -> list[CustodyEvent]:
        return sorted(
            (event for event in self.custody_events.values() if event.case_id == case_id),
            key=lambda event: event.occurred_at,
        )
