import logging
from dataclasses import dataclass
from typing import Protocol


logger = logging.getLogger("traceback.notifications")


@dataclass(frozen=True)
class Notification:
    recipient_uid: str
    kind: str
    case_id: str


class NotificationProvider(Protocol):
    def send(self, notification: Notification) -> None: ...


class MockNotificationProvider:
    def send(self, notification: Notification) -> None:
        logger.info("mock_notification kind=%s case_id=%s", notification.kind, notification.case_id)
